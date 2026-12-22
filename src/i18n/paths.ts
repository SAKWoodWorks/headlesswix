export function languagePath(path: string, pathname = window.location.pathname): string {
  const locale = pathname.match(/^\/(en|ru)(?=\/|$)/)?.[1];
  return locale ? '/' + locale + path : path;
}
