import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve, sep } from "node:path";

const dist = resolve("dist");
if (!existsSync(join(dist, "index.html"))) {
  throw new Error("Build the site before preparing a Wix preview (dist/index.html is missing).");
}

let rewritten = 0;

function visit(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const file = join(directory, entry.name);
    if (entry.isDirectory()) {
      visit(file);
      continue;
    }
    if (!entry.isFile() || !file.endsWith(".html")) continue;

    const html = readFileSync(file, "utf8");
    const previewHtml = html.replace(
      /\b(href|action|formaction)=(['"])(\/[^'"]*)\2/gi,
      (attribute, name, quote, value) => {
        if (value.startsWith("//")) return attribute;

        const match = value.match(/^([^?#]*)([?#][\s\S]*)?$/);
        if (!match) return attribute;
        const pathname = match[1];
        if (pathname !== "/" && !pathname.endsWith("/")) return attribute;

        const relative = pathname === "/" ? "index.html" : `${pathname.slice(1)}index.html`;
        const indexFile = resolve(dist, relative);
        if (!indexFile.startsWith(`${dist}${sep}`) || !existsSync(indexFile)) return attribute;

        rewritten += 1;
        return `${name}=${quote}${pathname === "/" ? "/index.html" : `${pathname}index.html`}${match[2] ?? ""}${quote}`;
      },
    );

    if (previewHtml !== html) writeFileSync(file, previewHtml);
  }
}

visit(dist);
console.log(`Rewrote ${rewritten} internal links for Wix's static preview host.`);
