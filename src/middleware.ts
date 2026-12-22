import type { MiddlewareHandler } from 'astro';

export const onRequest: MiddlewareHandler = async (context, next) => {
  if (!import.meta.env.DEV) return next();
  const { renderDevelopmentLocale } = await import('./i18n/development');
  return renderDevelopmentLocale(context, next);
};
