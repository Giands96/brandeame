# Brandeame Astro build
Branch: feat/brandeame-astro-build (baseline commit 49bd69d on main). Delivery: work-unit commits on feature branch; push/PR/merge are user decisions.
Test runner: pnpm build / pnpm astro check when available. Source of design truth: BRANDEAME-referencia.html (root). Fonts: Yorkmade (public/Yorkmade Demo.woff2) for headings/strong text; Manrope for body text.

## Specs
- S1: "No apruebo la Fase 3 completa. Primero haz los commits." — Baseline commit made before feature work (49bd69d). No TourViewer/PhotoSphereViewer exists in this repo (verified by grep in src/); nothing of the old viewer is deleted, and no hotspot/scene/tour editor is created. Fase 3b waits for backend.
- S2: "crees 6 sub-agentes para que separen las tareas" — Six parallel bounded writers with disjoint edit surfaces (see Tasks), parent owns git and final seam/integration.
- S3: Modular project folders and .astro components built from the reference HTML; preserve its sections, copy (Spanish), and visual design. Reference sections observed: hero, enredos, tiempo, prueba, home-menu/principle, bench, by-team/studio, origen, vision, gallery (demos), comparar, showroom/servicios, catalog services (procesos, sistemas, web, nfc), proceso, alcance, contacto, footer.
- S4: "crear un Design.md para establecer reglas de diseño" based strictly on BRANDEAME-referencia.html — no invented data/design outside it; user font override: Yorkmade for titles/strong text, Manrope for body.
- S5: Install GSAP and create animations from the reference (hero loop/stage movement, scroll reveals, meter, compare) using installed animation skills; respect prefers-reduced-motion.
- S6: Interactive logic only for what the reference already contains: contact form (WhatsApp/email shown as "Por confirmar" in reference — do not invent contact data), time meter/simulator, before-after compare slider, demos/gallery, service showroom/tabs if present in reference. No editors, no invented backend.
- S7: Legal section only if the reference/site requires it (contact form collecting data implies privacy notice): aviso legal, privacidad, términos, cookies — with "Por confirmar" placeholders for legal identity data not present in the reference; never invent razón social, RUC, address, or phone.
- S8: SEO/positioning/optimization: search installed skills first; if none exists, create one under .agents/skills/seo-optimization/. Deliver audit + robots.txt; parent applies head/meta at seam.
- S9: "Antes de iniciar con el proyecto, crea un iniaciliza git en el proyecto" — git init done, branch main, baseline committed, feature branch created.
- S10: "En la carpeta public se encuentra la fuente Yorkmade, el cual se utiliza para titulos y textos fuertes, la fuente para los textos será Manrope" — @font-face Yorkmade from /Yorkmade%20Demo.woff2; Manrope for body; tokens --font-display / --font-body.

## Tasks
- T1 (S3,S10) delegated-parallel-writer — done, commit 80f6d91.
- T2 (S4,S10) delegated-parallel-writer — done, commit ec14790.
- T3 (S5) delegated-parallel-writer — done, commit 08ad287 (gsap 3.15.1).
- T4 (S6) delegated-parallel-writer — done, commit 5c78dd1.
- T5 (S7) delegated-parallel-writer — done, commit ba44e74.
- T6 (S8) delegated-parallel-writer — done, commit 17f004e.
- T7 (S3,S5,S6,S7,S8 seam) parent inline — done, in commits 80f6d91 (Layout wiring: animations.css, initAnimations+initAllInteractive, motion toggle persisted as brandeame-motion; header data-menu-toggle/data-nav; footer legal links; h1 demotions leaving hero as only h1; DemoShowcase/ServiceShowroom mounts; [data-demo-showcase]{display:contents}).
- T8 (S3 assets) NOT started — extract reference data-URI images (13 imgs) to public assets and wire slots (hero cat/ring, studio friends/letter-cat, gallery mosaic, comparar shoe, demo case images, cabinet). Deferred explicitly; placeholders currently render empty.

## Log
- L1 (user, verbatim): "No apruebo la Fase 3 completa. Primero haz los commits. Apruebo solo la Fase 3a: reemplazar el TourViewer con Photo Sphere Viewer." + constraints (same features, dynamic load, do not delete old viewer until tested, no hotspot/scene editor; Fase 3b waits for backend). Verified: no TourViewer exists in this repo, so S1 records the boundary without inventing that feature here.
- L2 (user, verbatim): "Actúa como un Diseñador UX UI Web Profesional, en la raíz del proyecto tienes el html, BRANDEAME-referencia, el cual es el diseño creado por otro modelo. Necesito que crees 6 sub-agentes para que separen las tareas..." (full text in conversation; six lanes: structure/components, Design.md, GSAP animations, interactive logic, legal, SEO skills; good practices, ask before actions if user intervention required; initialize git first).
- L3 (user, verbatim): "En la carpeta public se encuentra la fuente Yorkmade, el cual se utiliza para titulos y textos fuertes, la fuente para los textos será Manrope" — recorded as S10.
- L4 evidence: git init + baseline 49bd69d; branch feat/brandeame-astro-build. All 6 lanes completed (writer handoffs with builds). Parent seam wired and verified: `pnpm build` exit 0 — 5 pages (/, /legal/* x4). dist/index.html spot-check (utf8): lang es-PE, reference title present, exactly 1 h1 (hero), data-demo-showcase + data-service-showroom present, 4 legal links in footer, form#brief + meter ids present. Corrections from T6 evidence: reference title uses "·", meta description exists (158 chars, already used verbatim), reference lang es-PE. Reference contains NO GSAP code (WAAPI/CSS motion recreated equivalently). Legal pages carry [Por confirmar] placeholders — publish blocked until user supplies identity data. Engram mirror PENDING: mem_save failed in every lane ("foreign-project"/degraded transport); this file is the source.
- L5 review assess (first run, tree with odd/ untracked): risk high, review_due true (high_risk) but unassessable (untracked inventory required) — informative only, tier not lowered, writer verification stands. Native review not started on the accumulated branch (candidate must be a work-unit slice, not the whole branch). Re-run after this doc commits.
- Next: user reviews local build (pnpm dev --background / astro dev stop|status|logs per AGENTS.md); approve T8 asset extraction slice; supply legal identity data + real domain/OG image for canonical/OG/sitemap (SEO audit §10); push/PR remain user decisions.
