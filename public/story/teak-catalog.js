function redirectLegacyCategory() {
  let id;
  try {
    id = decodeURIComponent(location.hash.slice(1));
  } catch {
    return;
  }
  const target = document.getElementById(id);
  if (target instanceof HTMLAnchorElement && target.classList.contains('teak-card')) {
    const destination = new URL(target.href);
    destination.search = location.search;
    location.replace(destination.href);
  }
}

addEventListener('hashchange', redirectLegacyCategory);
redirectLegacyCategory();
