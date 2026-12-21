from __future__ import annotations

import json
import shutil
import zipfile
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "dist"
MAP_FILE = ROOT / "scripts" / "wix-media-map.json"
RELEASE_ROOT = ROOT / ".astro" / "wix-release"
TEXT_EXTENSIONS = {".html", ".css", ".js", ".mjs", ".json", ".xml", ".txt", ".webmanifest"}
MAX_SITE_BYTES = 20 * 1024 * 1024
MAX_SITE_FILES = 2000
MAX_ZIP_BYTES = 10 * 1024 * 1024


def main() -> None:
    if not (DIST / "index.html").is_file():
        raise SystemExit("dist/index.html is missing. Run npm run build first.")
    if not MAP_FILE.is_file():
        raise SystemExit(f"Missing Wix Media map: {MAP_FILE}")

    mapping: dict[str, str] = json.loads(MAP_FILE.read_text(encoding="utf-8"))
    if not mapping:
        raise SystemExit("Wix Media map is empty.")

    replacement_count = 0
    for path in DIST.rglob("*"):
        if not path.is_file() or path.suffix.lower() not in TEXT_EXTENSIONS:
            continue
        try:
            original = path.read_text(encoding="utf-8")
        except UnicodeDecodeError:
            continue

        updated = original
        for rel, url in sorted(mapping.items(), key=lambda item: len(item[0]), reverse=True):
            replacement_count += updated.count("/" + rel)
            updated = updated.replace("/" + rel, url)
            replacement_count += updated.count(rel)
            updated = updated.replace(rel, url)

        malformed = "/https://static.wixstatic.com/media/"
        if malformed in updated:
            replacement_count += updated.count(malformed)
            updated = updated.replace(malformed, "https://static.wixstatic.com/media/")

        if updated != original:
            path.write_text(updated, encoding="utf-8")

    if replacement_count == 0:
        raise SystemExit("No Wix Media image references were found in dist; stopping before upload.")

    stamp = datetime.now().strftime("%Y%m%d-%H%M%S")
    release_dir = RELEASE_ROOT / f"self-publish-{stamp}"
    site_dir = release_dir / "site"
    archive = release_dir / "headless-static-site.zip"
    if release_dir.exists():
        raise SystemExit(f"Release directory already exists: {release_dir}")
    site_dir.mkdir(parents=True)

    for path in DIST.rglob("*"):
        if not path.is_file():
            continue
        rel = path.relative_to(DIST)
        rel_posix = rel.as_posix()
        if rel_posix in {"_redirects", "wix.config.json"}:
            continue
        target = site_dir / rel
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(path, target)

    active_refs = {url: 0 for url in mapping.values()}
    for path in site_dir.rglob("*"):
        if not path.is_file() or path.suffix.lower() not in TEXT_EXTENSIONS:
            continue
        try:
            content = path.read_text(encoding="utf-8")
        except UnicodeDecodeError:
            continue
        for url in active_refs:
            active_refs[url] += content.count(url)

    removed_local_images = 0
    for rel, url in mapping.items():
        if active_refs[url]:
            local_image = site_dir.joinpath(*Path(rel).parts)
            if local_image.is_file():
                local_image.unlink()
                removed_local_images += 1

    license_file = site_dir / "story" / "vendor" / "three" / "LICENSE"
    if license_file.is_file():
        license_file.rename(license_file.with_name("LICENSE.txt"))

    files = [path for path in site_dir.rglob("*") if path.is_file()]
    if not (site_dir / "index.html").is_file():
        raise SystemExit("Prepared deployment is missing root index.html.")
    if len(files) > MAX_SITE_FILES:
        raise SystemExit(f"Site has {len(files)} files; Wix allows at most {MAX_SITE_FILES}.")
    total_bytes = sum(path.stat().st_size for path in files)
    if total_bytes > MAX_SITE_BYTES:
        raise SystemExit(f"Prepared site is {total_bytes} bytes, above Wix's 20 MiB total file limit.")

    with zipfile.ZipFile(archive, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=6) as zf:
        for path in files:
            zf.write(path, arcname=path.relative_to(site_dir).as_posix())

    archive_bytes = archive.stat().st_size
    if archive_bytes >= MAX_ZIP_BYTES:
        raise SystemExit(f"ZIP is {archive_bytes} bytes. Keep it below 10 MB before uploading.")

    print(json.dumps({
        "archive": str(archive),
        "fileCount": len(files),
        "siteBytes": total_bytes,
        "siteMiB": round(total_bytes / 1024 / 1024, 2),
        "zipBytes": archive_bytes,
        "rewrittenMediaReferences": replacement_count,
        "removedLocalImages": removed_local_images,
        "referencedMediaImages": sum(1 for count in active_refs.values() if count),
    }, separators=(",", ":")))


if __name__ == "__main__":
    main()

