# SEO and migration

Run `npm run build`, then `node scripts/check-seo.mjs`. The default build keeps the existing noindex policy. The check reads the generated HTML, structured data, alternate links, redirect destinations and sitemap. Use `npm run preview:seo` to exercise HTTP redirects locally.

Build with `PUBLIC_INDEX_SITE=true` to publish `/sitemap.xml` and `/llms.txt` on the production host. The sitemap lists indexable canonical URLs. The Thai-language `llms.txt` summarizes the business and links to key product, service and contact pages.

The build hook emits the public slug pages under `dist/blog/` and `dist/products/`. Source records use Wix IDs. Refresh the two catalog snapshots together. Refresh the blog snapshot and rebuild to create indexable URLs for newly published Wix posts. Until the next build, visitors can open those posts through the live feed.

The host must apply the 301 rules in `dist/_redirects` before serving files. Static HTML fallbacks also forward old links, but send no HTTP 301 by themselves. Verify redirects on the selected hosting service before replacing the existing site. Check an old Thai product URL, a post with a fragment and a URL with campaign parameters.

The migration audit left four standalone pages without a verified equivalent. Review `/items-1`, `/blank-2`, `/custom-milling` and `/equipments` before migration, along with the 12 `/productgallery/` pages and four author profiles in the Wix sitemap. Treatment pages lead to the relevant article or the pine catalog.

The former Thai and English teak URLs send a 301 to the new overview or the corresponding category page. The old `/board-planks` page is the teak timber page. The overview also forwards saved `#Teak_New_*` links to the matching category.

The production origin defaults to https://www.sakwoodworks.com and can be supplied through PUBLIC_SITE_URL at build time. Optional PUBLIC_GA4_ID and PUBLIC_GOOGLE_SITE_VERIFICATION values are unset by default. Check consent settings and existing tag manager configuration before supplying an analytics ID to avoid duplicate tracking.

The standalone English and Russian URLs cover products overview, teak, wholesale services, wood calculator, FAQ and downloads. Other routes retain the browser language selector. Update `scripts/seo-languages.mjs` and the translation dictionaries together when adding localized pages.
