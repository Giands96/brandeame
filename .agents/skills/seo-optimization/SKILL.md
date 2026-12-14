---
name: seo-optimization
description: "Trigger: SEO, positioning, meta tags, sitemap, robots, Core Web Vitals. Audit and fix Astro SEO without inventing business data."
license: Apache-2.0
metadata:
  author: "brandeame"
  version: "1.0"
---

# SEO Optimization

## Activation Contract

Load when asked for SEO, positioning, meta/Open Graph/Twitter tags, canonical,
sitemap, robots.txt, structured data, headings/alt audit, or Core Web Vitals
on an Astro (or static) site.

## Hard Rules

- Never invent a domain, address, phone, email, RUC/legal identity, geo,
  opening hours, price range, ratings, or reviews. Use `Por confirmar` /
  `TODO-DOMAIN` placeholders and say what is missing.
- Ship structured data only with fields verified in the source content.
  Omit `url`/`@id` until the domain is known; omit absent contact fields.
- Keep exactly one `<h1>` per page. Demote duplicate promotional `<h1>`s to `<h2>`.
- Set `<html lang="es-PE">` for a Peru/Spanish site (plain `es` if the parent prefers).
- Never point `og:image` or canonical at a placeholder, data URI, or invented domain.
- Do not install `@astrojs/sitemap` or any package without explicit authorization.

## Decision Gates

| Question | Branch |
|---|---|
| Domain/site URL known? | Yes: absolute canonical, OG URL/image, sitemap line. No: omit canonical/OG-url or leave commented `TODO-DOMAIN`; `robots.txt` allows all. |
| Business data complete (name, area, contact)? | Yes: minimal `ProfessionalService` JSON-LD with only verified fields. No: omit JSON-LD; do not fabricate the rest. |
| Image decorative or informative? | Decorative (incl. `aria-hidden` parent): `alt=""`. Informative: descriptive Spanish `alt`, plus `width`/`height`. |
| Hero/LCP image or below-fold? | Hero: eager + `fetchpriority="high"`. Below-fold: `loading="lazy"` + dimensions. |

## Execution Steps

1. Search installed/project skills first; reuse an existing SEO skill if one exists.
2. Audit the source of truth (reference HTML / current Layout): title, meta
   description, lang, canonical, OG/Twitter, robots meta, JSON-LD, h1/h2/h3,
   landmarks, image alt/dimensions, fonts. Cite file:line evidence.
3. Write the fix plan under `docs/seo/`; apply head/meta edits only in the
   surface you own (Layout seam belongs to the parent/integrator).
4. In `<head>`: charset, viewport, title (≤~60 chars), meta description
   (~150–160 chars), theme-color, canonical (if domain known), OG/Twitter,
   favicons, font preloads. See `references/seo-checklist.md` for snippets.
5. Fix outline/semantics: one h1, sequential headings, labelled navs,
   `header`/`main`/`footer`, descriptive alt text.
6. Performance: self-host Yorkmade (`/Yorkmade%20Demo.woff2`, headings/strong)
   + Manrope (body) with `font-display: swap`; preload only critical Yorkmade;
   move data-URI images to real asset files with dimensions.
7. Create `public/robots.txt` (allow all; sitemap line only when domain known).
8. Sitemap: `@astrojs/sitemap` (needs `site` in config + authorized install)
   or a manual `sitemap.xml`; never guess the domain.
9. Verify: `pnpm build`, inspect built `<head>`, check headings/alt in source,
   and run Core Web Vitals checks (LCP < 2.5s, INP < 200ms, CLS < 0.1).

## Output Contract

Return: skills found/reused or created (exact paths), audit doc path,
robots.txt status, build result, and a seam checklist with any
`TODO-DOMAIN` / missing-data placeholders explicitly listed.

## References

- `references/seo-checklist.md` — head snippets, structured-data template, CWV checks.
