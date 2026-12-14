# SEO Checklist (Astro static sites)

Local supporting detail for `seo-optimization`. Load this when applying the plan.

## Head template (Layout seam)

```html
<html lang="es-PE">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Brandeame · Mejora de procesos y sistemas a medida en Perú</title>
  <meta name="description" content="Ordenamos los procesos de tu negocio y creamos herramientas a medida para gestionar pedidos, citas, inventarios y tareas en equipo. Atendemos en todo el Perú." />
  <meta name="theme-color" content="#FFF8ED" />
  <!-- Only when the real domain is known (Astro: set `site` in astro.config.mjs):
  <link rel="canonical" href={new URL(Astro.url.pathname, Astro.site)} />
  <meta property="og:type" content="website" />
  <meta property="og:locale" content="es_PE" />
  <meta property="og:site_name" content="Brandeame" />
  <meta property="og:title" content="Brandeame · Mejora de procesos y sistemas a medida en Perú" />
  <meta property="og:description" content="..." />
  <meta property="og:url" content={new URL(Astro.url.pathname, Astro.site)} />
  <meta property="og:image" content={new URL('/og.jpg', Astro.site)} />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="..." />
  <meta name="twitter:description" content="..." />
  <meta name="twitter:image" content={new URL('/og.jpg', Astro.site)} />
  -->
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <link rel="icon" href="/favicon.ico" />
  <link rel="preload" href="/Yorkmade%20Demo.woff2" as="font" type="font/woff2" crossorigin />
</head>
```

Rules: title ≤ ~60 chars, description ~150–160 chars, unique per page.
`og:image` must be a real 1200×630 asset file — never a data URI or placeholder URL.
Omit the whole canonical/OG-URL block until the domain is confirmed.

## Fonts & performance

- Yorkmade: `@font-face` from `/Yorkmade%20Demo.woff2` (local `public/`, headings/strong), `font-display: swap`. Preload it only; it is the LCP-critical display face.
- Manrope: body font. Self-host (woff2, `swap`, unicode-range if split) or a single Google Fonts CSS request with `display=swap`. Never embed fonts as data URIs in HTML.
- Images: real files (WebP/AVIF) under `public/`/`src/assets`, always `width`/`height` (CLS), hero `fetchpriority="high"`, below-fold `loading="lazy"`, informative `alt` in page language, decorative `alt=""`.

## Structured data (only with verified data)

```json
{
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  "name": "Brandeame",
  "description": "Mejora de procesos y sistemas a medida en Perú.",
  "areaServed": "Perú",
  "knowsAbout": ["Mejora de procesos", "Sistemas a medida", "Diseño web", "NFC y QR"]
}
```

Add `url`, `email`, `telephone`, `address`, `geo`, `openingHours`, `priceRange`,
or `aggregateRating` **only** when each value is confirmed in source content.
Never invent ratings/reviews. Omit JSON-LD entirely until at least name +
service + area are verified (and `url` once the domain exists).

## Sitemap & robots

- `astro.config.mjs`: set `site: 'https://<real-domain>'` only when known, then
  `@astrojs/sitemap` (authorized install only) emits `/sitemap-index.xml`;
  alternative: hand-written `public/sitemap.xml` listing canonical URLs.
- `public/robots.txt`: `User-agent: *` + `Allow: /`; add
  `Sitemap: https://<real-domain>/sitemap-index.xml` only with a real domain.

## Core Web Vitals checks

- Targets: LCP < 2.5s, INP < 200ms, CLS < 0.1.
- Measure: `pnpm build` + `pnpm preview`, then Lighthouse (lab) and
  `web-vitals`/CrUX (field) once deployed. Lab-only scores do not prove field CWV.
- Check: hero image fetch priority, font-swap CLS (fallback `size-adjust`),
  image dimensions, deferred/non-blocking JS (GSAP), `prefers-reduced-motion`,
  no layout animation that shifts content. Note: never claim a CWV pass that
  was not measured.
