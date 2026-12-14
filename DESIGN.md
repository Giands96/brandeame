# Brandeame — Design Rules

Source of truth: `BRANDEAME-referencia.html` (root). Every rule below traces to a
selector, value, class, or markup pattern extracted from that file; the source is
cited inline for each token/rule. Anything not evidenced there is marked
**not evidenced in reference** — do not invent it.

## 0. User font override (supersedes the reference fonts)

> USER OVERRIDE (S10, user-provided, not from the reference): **Yorkmade** for
> titles/strong text, **Manrope** for body text. Tokens: `--font-display` /
> `--font-body`; Yorkmade via `@font-face` from `/Yorkmade%20Demo.woff2`
> (`public/Yorkmade Demo.woff2` exists in the repo).

This override replaces only the family names. All reference sizes, weights,
line-heights, letter-spacing, and casing below carry over unchanged.

- Reference display family `Poster` → apply `--font-display` (Yorkmade).
- Reference body family `Body` → apply `--font-body` (Manrope).
- Reference strong text (e.g. `.pitch p strong{font:700 1em/1.4 Body}` at small
  widths) → **Manrope bold** per user refinement: `<strong>`/`<b>` emphasis
  inside body copy always uses `--font-body` at weight 700, never the display
  face. Yorkmade remains for titles and display labels only.
- Numeric displays (meter outputs, receipt totals, prices) → Manrope bold
  with tabular figures (`font-variant-numeric: tabular-nums`), per user
  refinement.
- Font-swap utilities (user refinement): `.font-yorkmade` / `.font-manrope`
  in global.css set `font-family` from the tokens above; apply the class to
  any text run to reskin it without touching component CSS. The site header
  (brand, nav, «Hablemos») carries `font-yorkmade` per user request.
- Styling system: Tailwind CSS v4 is the single stylesheet entry
  (`src/styles/tailwind.css`, loaded by Layout before `animations.css`):
  `@theme` carries the design tokens (`--color-brand/cream/ink/lime-pop`,
  `--font-yorkmade`, `--font-manrope` → `font-yorkmade`/`font-manrope`
  utilities), `@font-face`/`@keyframes` stay unlayered, and the ported
  reference styles live in `@layer components` as semantic classes (GSAP/JS
  hooks select by them). Utilities layer wins for one-off overrides in markup.
- Manrope loading source (file/CDN/@font-face declaration): **not evidenced in
  reference** and no Manrope file exists in `public/` — loading is an
  implementation decision for the seam task, not a design token.
- Yorkmade weights: only the single demo file is provided; no weight axis is
  evidenced. **not evidenced in reference**.

## 1. Reference fonts (evidenced, before the override)

| Rule | Value | Source |
|---|---|---|
| Body face | `@font-face{font-family:Body;…format("truetype");font-weight:400;font-display:swap}` and a second `Body` face at `font-weight:700` | `@font-face` rules (embedded data URIs) |
| Poster face | `@font-face{font-family:Poster;…format("woff2");font-display:swap}` (no weight declared) | `@font-face` rule |
| Body stack | `Body,Arial,sans-serif` | `body{font:1.125rem/1.45 Body,Arial,sans-serif}` |
| Display stack | `Poster,Impact,sans-serif` | `h1,h2,.brand,.big-brand,…{font:400 1em/.94 Poster,Impact,sans-serif}` |
| Embedded-font licences in file | OFL comments naming the Nunito and DM Sans projects | file header comments (`Licencias de las fuentes incorporadas`) |

The file does not state which embedded binary maps to `Body` vs `Poster`;
do not assert a mapping.

## 2. Color tokens

All from `:root` unless noted. Token names are the reference's own.

| Token | Value | Source |
|---|---|---|
| `--blue` | `#073bee` | `:root` |
| `--cream` | `#fff8ed` | `:root` |
| `--ink` | `#202329` | `:root` |
| `--lime` | `#c8e86b` | `:root` |
| `--paper` | `var(--cream)` | `:root` |
| `--accent` | `var(--blue)` (default) | `:root` |
| `--accent` on dark sections | `var(--lime)` | `.ink,footer,.blue{--accent:var(--lime);color:var(--cream);background:var(--ink)}` |
| Section themes | `.ink`/`footer`: bg `--ink`, text `--cream`; `.blue`: bg `--blue`; `.lime`: bg `--lime` | `.ink,footer,.blue{…}`, `.blue{background:var(--blue)}`, `.lime{background:var(--lime)}` |
| Default text/background | `color:var(--ink);background:var(--paper)` | `body{…}` |
| Selection | text `--ink` on `--lime` | `::selection{color:var(--ink);background:var(--lime)}` |
| Meta theme-color | `#FFF8ED` | `<meta name="theme-color" content="#FFF8ED">` |

Local literals (evidenced in one component only — not global tokens):
`#efefef` (`.compare .old{background:#efefef}`), `#bbb` (`.compare hr{border-top:1px solid #bbb}`),
`#dedbd4` (knob range track, `.knobs input::-webkit-slider-runnable-track`).
No other color tokens are evidenced; absence of `prefers-color-scheme` handling
was verified (0 occurrences in the reference CSS) — **no dark-mode variant is
evidenced**.

## 3. Typography

| Element | Rule | Source |
|---|---|---|
| Body text | `1.125rem/1.45`, `--font-body` (override), `-webkit-font-smoothing:antialiased` | `body{font:1.125rem/1.45 Body,Arial,sans-serif;…}` |
| Display group | `400 1em/.94`, `letter-spacing:-.037em`, `--font-display` (override): applies to `h1,h2,.brand,.big-brand,.index b,.wordplay b,.ticker span,.compare-link b,.preview b,.ticket b,.plastic b,.compare .new b` | shared display rule |
| `h1` base | `font-size:clamp(3rem,7.8vw,8rem)`; `h1,h2{text-wrap:balance}` | `h1{…}`, `h1,h2{margin:0}` block |
| `h2` base | `font-size:clamp(2.8rem,5.4vw,5.8rem)` | `h2{…}` |
| Hero headline | `.headline{font-size:min(13.3vw,20.8svh,13.5rem);width:4.92em}`; `.headline h1{text-transform:uppercase;line-height:.83;letter-spacing:-.04em}` | `.headline`, `.headline h1` |
| `h3` (worklog) | `700 clamp(1.22rem,1.7vw,1.65rem)/1.15`, `letter-spacing:-.035em`, `margin-bottom:.5rem` | `.worklog h3` |
| Emphasis in headings | `em{font-style:normal;color:var(--accent)}` — accent-colored, **not italic** | `em{…}` |
| Paragraphs | `max-width:43ch;text-wrap:pretty`; `p{margin-top:1rem}` in later contexts | `p{…}` |
| Hero pitch | `.pitch p{max-width:46ch;font-size:clamp(1.05rem,1.37vw,1.38rem);line-height:1.32;letter-spacing:-.027em;text-wrap:balance}` | `.pitch p` |
| Kicker (eyebrow) | `font-weight:bold;font-size:.91rem;letter-spacing:.06em;text-transform:uppercase;margin-bottom:1.5rem;display:flex;align-items:center;gap:.65rem;color:var(--accent)`, with `.kicker:before{content:'';height:1.1em;width:4px;background:currentColor;transform:skew(-16deg)}` | `.kicker`, `.kicker:before` |
| Receipt total | `font:400 clamp(2.5rem,4.35vw,4.2rem)/1 Poster;color:var(--blue)` → Manrope numeric per user refinement (size/color unchanged) | `.sum-total strong` |
| Knob output | `font:400 1.8rem/1 Poster;color:var(--blue);font-variant-numeric:tabular-nums` → display token per override | `.knobs output` |
| Big brand (footer) | `font-size:min(16.3vw,222px);line-height:.92;color:var(--cream)`, hover `--lime` | `.big-brand`, `.big-brand:hover` |
| Brand (header) | `font-size:clamp(1.75rem,2.45vw,2.5rem);letter-spacing:-.048em;transform:rotate(-3deg);color:var(--cream);-webkit-text-stroke:.16em var(--blue)` | `.brand` |

Note: several `h1`/`h2` context overrides exist (e.g. `.contact h1{font-size:clamp(3.6rem,8vw,8rem);color:var(--blue)}`,
`.principle h2{font-size:clamp(2.55rem,4.55vw,4.6rem)}`, `.by-team h2{font-size:clamp(2.5rem,4.2vw,4.2rem)}`,
`.farewell h2{font-size:clamp(2.5rem,5vw,5.3rem)}`) — reuse the base rule and apply
the section's own override where the section has one.

## 4. Spacing & layout

| Token/pattern | Value | Source |
|---|---|---|
| `--gap` (section vertical rhythm) | `clamp(4rem,8vw,8.25rem)` | `:root` |
| `--nav` (header height) | `80px`; `html{scroll-padding-top:var(--nav)}` | `:root`, `html{…}` |
| `--ease` | `cubic-bezier(.2,.75,.24,1)` | `:root` |
| `.pad` | `padding-block:var(--gap)` | `.pad{…}` |
| `.wrap` (container) | `width:min(88%,1200px);margin-inline:auto` | `.wrap{…}` |
| `.split` (two-column) | `display:grid;grid-template-columns:1fr 1fr;align-items:center;gap:8%`; `.split>*{min-width:0}` | `.split`, `.split>*` |
| `.split` top-aligned variants | `.steps{align-items:start}`, `.catalog .split{align-items:start}` | `.steps`, `.catalog .split` |
| Hero | `padding:clamp(3.2rem,7svh,7rem) 0 clamp(3.75rem,8svh,7rem);min-height:min(82svh,900px)`, centered flex column | `.hero{…}` |
| Studio/services stage grid | `.studio-inner,.console-inner{display:grid;grid-template-columns:49% 48%;justify-content:space-between;…;min-height:min(calc(94svh - var(--nav)),840px);padding-block:clamp(64px,6.5vw,105px)}` | `.studio-inner,.console-inner` |
| Gallery mosaic | `.mosaic{display:grid;grid-template-columns:2fr 1fr 1fr;grid-template-rows:repeat(2,min(24vw,385px));gap:6px;max-width:1600px}`; first cell `grid-row:span 2;background:var(--lime)` | `.mosaic`, `.mosaic a:first-child` |
| Contact | `.contact{min-height:75svh}` | `.contact{…}` |
| Offers (catalog articles) | `.offers article{min-height:min(75svh,720px);display:flex;flex-direction:column;align-items:start;justify-content:center;padding:3rem 0}` | `.offers article` |
| Worklog timeline | `.worklog{list-style:none;padding:0 0 0 1.8rem;…}` with dashed left border (`.worklog:before`) and lime dot markers (`background:var(--lime);box-shadow:0 0 0 6px var(--blue)`) | `.worklog`, `.worklog:before`, `.worklog li:before` |

No global spacing scale beyond `--gap`/`--nav` and per-component values above
is evidenced.

## 5. Section inventory (markup order)

Page panels are `[data-page]` divs toggled by the reference script;
`[hidden]{display:none!important}` applies to inactive panels (source: `[hidden]{…}`).

| # | Panel (`data-page`) | Section element | Theme classes | id |
|---|---|---|---|---|
| — | (header) | `<header>` sticky | cream bg | nav `id="principal"` |
| 1 | `inicio` | `section.hero.stage.loop` | default (paper) | — |
| — | `inicio` | `div.ticker.loop` (after hero) | blue bg | — |
| 2 | `inicio` | `section.ink.loop.pad` | ink | `enredos` |
| 3 | `inicio` | `section.pad.meter-zone` | cream (`background:var(--cream)`, `.meter-zone`) | `tiempo` |
| 4 | `inicio` | `section.ink.pad` | ink | `prueba` |
| 5 | `inicio` | `section.pad.wrap.home-menu` | default | — |
| 6 | `inicio` | `section.blue.pad.bench` | blue | — |
| 7 | `inicio` | `section.wrap.pad.split.by-team` | default | — |
| 8 | `nosotros` | `section.studio.loop` | default | — |
| 9 | `nosotros` | `section.ink.pad` | ink | `origen` |
| 10 | `nosotros` | `section.wrap.pad.split.vision` | default | — |
| 11 | `demos` | `section.ink.gallery` | ink | — |
| 12 | `demos` | `section.wrap.pad.split` | default | `comparar` |
| 13 | `servicios` | `section.showroom.blue.loop` | blue | — |
| 14 | `servicios` | `section.ink.pad.catalog` | ink | articles `procesos`, `sistemas`, `web`, `nfc` |
| 15 | `servicios` | `section.pad.wrap.split.steps` | default | `proceso` |
| 16 | `servicios` | `section.lime.pad` | lime | `alcance` |
| 17 | `contacto` | `section.wrap.pad.split.contact` | default | `contacto` (panel id) |
| — | (footer) | `<footer>` | ink (`.ink,footer,…`) | — |

`<main id="contenido" tabindex="-1">` wraps all panels (source: markup).

## 6. Components

### Header / nav
- `header{height:var(--nav);position:sticky;top:0;background:var(--cream);z-index:20}` (source: `header{…}`).
- `.top{height:100%;display:grid;grid-template-columns:1fr auto 1fr}` (source: `.top{…}`).
- Nav links: `.nav,.subnav{gap:clamp(1.25rem,2.6vw,3rem);font-weight:700;font-size:1rem}`;
  underline grows on hover/current — `.nav a:after{…transform:scaleX(0) rotate(-2deg)…}`,
  `.nav a:hover:after,.nav a[aria-current]:after{transform:scaleX(1) rotate(-2deg)}`,
  current link colored `var(--accent)` (`.nav a[aria-current]{color:var(--accent)}`).
- `.talk` (header CTA, smaller pill): `font-size:1rem;padding:.8rem 1.45rem;min-height:44px` (source: `.talk{…}`).

### Buttons & links
- Base `.btn`: `border-radius:10rem` (pill); `background:var(--ink);color:var(--cream);font-weight:700;
  display:inline-flex;justify-content:center;line-height:1;padding:1.1rem 1.8rem;min-height:48px;
  transition:transform .32s var(--ease),background .25s,color .25s` (source: `.btn{…}`).
- `.btn:hover` (base): `background:var(--blue);color:var(--cream);transform:translateY(-3px) rotate(-2deg)`;
  `.btn:active{transform:scale(.97)}` (source: `.btn:hover,.talk:hover{…}`, `.btn:active{…}`).
- Context variants (later overrides win in their sections):
  - Hero/pitch: `.pitch .btn{background:var(--lime);color:var(--ink);border:2px solid;box-shadow:0 4px var(--ink);margin-top:1.7rem}`,
    hover `background:var(--blue);color:var(--cream)` (source: `.pitch .btn`, `.pitch .btn:hover`).
  - On ink sections/footer: `.ink .btn,footer .btn{background:var(--lime);color:var(--ink)}`,
    hover `background:var(--cream)` (source: `.ink .btn,footer .btn{…}`, `.ink .btn:hover,footer .btn:hover{…}`).
  - Receipt zone: `.receipt-zone .btn{background:var(--lime);color:var(--ink)}`, hover cream (sources: `.receipt-zone .btn{…}`, `.receipt-zone .btn:hover{background:var(--cream)}`).
- Text link `.under`: `display:inline-flex;font-weight:700;margin-top:1.6rem;border-bottom:2px solid;
  padding-bottom:.1rem;transition:color .2s,transform .3s`; hover `color:var(--accent);transform:translateY(-2px)`
  (source: `.under{…}`, `.under:hover{…}`).
- Index list (home-menu): `.index{margin-top:3.5rem;border-bottom:2px solid}`;
  `.index a{display:grid;grid-template-columns:1fr .73fr auto;gap:1rem;padding:1.75rem 0;border-top:2px solid}`;
  `.index b{font-size:clamp(2rem,3.5vw,3.5rem)}` (display token per override);
  `.index a:hover,.index a:focus-visible{padding-inline:1.2rem;color:var(--blue)}`, plus icon rotates 90deg
  (`.index a:hover i{transform:rotate(90deg)}`) (sources: `.index`, `.index a`, `.index b`, `.index i`).
- Choice tabs (`.choices`, demo switcher): `gap:1.5rem;margin:1.8rem 0 1.5rem;border-bottom:1px solid #fff8ed44`;
  buttons `padding:.7rem 0;font-weight:700;border-bottom:3px solid transparent`;
  `[aria-pressed=true]` → `color:var(--lime);border-color:var(--lime)` (sources: `.choices`, `.choices button`, `.choices [aria-pressed=true]`).
- Console menu (services showroom): display type at `font:400 min(7.95vw,108px)/.98 Poster` → display token
  per override; pressed button shifts `translateX(.3em)` in `--lime` with a scaling dot `:before`
  (sources: `.console-menu`, `.console-menu button[aria-pressed=true] span`, `:before`).

### Ticker
`.ticker{display:flex;background:var(--blue);padding:1.3rem 0;overflow:hidden;color:var(--cream)}`;
spans uppercase display type `clamp(1.5rem,2.4vw,2.65rem)`; flower SVGs in `--lime`
(sources: `.ticker`, `.ticker span`, `.ticker svg`).

### Details / summary (enredos, proceso)
`details{border-bottom:1px solid}` (first child also top border);
`summary{min-height:5rem;font-weight:700;font-size:1.25rem;letter-spacing:-.035em}` with
`summary:after{content:'+'}`, open state rotates the `+` 45deg and colors the summary
`var(--blue)` on paper / `var(--lime)` on ink (sources: `details{…}`, `summary{…}`, `summary:after{…}`,
`details[open] summary{…}`; ink-context overrides in the `.steps`/ink rules).

### Forms & inputs
- Brief form (`#alcance`, lime section): `fieldset{padding:0;background:none;border:0}`;
  `legend{font-weight:bold;font-size:1.6rem;letter-spacing:-.04em}` (source: `fieldset{…}`, `legend{…}`).
- Checkbox: `input[type=checkbox]{accent-color:var(--blue);width:1.35rem;height:1.35rem}` (source: `input[type=checkbox]{…}`).
- Textarea (`#need`): `width:100%;padding:1rem;border:2px solid;resize:vertical;background:var(--cream);
  border-radius:1rem;font-size:1rem;margin:.5rem 0 1.25rem` (source: `textarea{…}`); `font:inherit;color:inherit`.
- Knob ranges (time meter): track `height:9px;border-radius:10px` filled to `--progress` with
  `var(--blue)` over `#dedbd4`; thumb `25px` circle `background:var(--lime);border:2px solid var(--ink);
  box-shadow:0 2px var(--ink)`; `accent-color:var(--blue)` (sources: `.knobs input…` rules).
  Labels sit above each range with a display-type `<output>` (`.knobs label`, `.knobs output`, markup).
- Compare slider: invisible full-overlay range (`opacity:0;cursor:ew-resize;touch-action:pan-y`) driving
  `--x`; `.compare{aspect-ratio:1.1;background:var(--lime);border-radius:6%;border:2px solid}`;
  old layer clipped with `clip-path:inset(0 calc(100% - var(--x)) 0 0)` (sources: `.compare`, `.compare input`, `.compare .old`).
- Receipt (meter result): `.receipt{background:var(--cream);width:min(88%,365px);padding:2.1rem 6% 1.85rem;
  transform:rotate(4deg);box-shadow:0 12px 20px #08103042;font-family:ui-monospace,monospace}` (source: `.receipt{…}`).
  This monospace receipt face is a local component choice, outside the font override.

### Footer
`.farewell{padding:var(--gap) 0;gap:2rem}`; `.bottom{border-top:1px solid #fff8ed66;padding:1.8rem 0}`;
`.back` hover `--lime`; `.big-brand` as in §3 (sources: `.farewell`, `.bottom`, `.back`, `.big-brand`).
Hidden on the `servicios`/`contacto` views: `[data-view=contacto] .farewell,[data-view=servicios] .farewell{display:none}`.

## 7. Motion hooks

| Hook | Behavior (evidenced) | Source |
|---|---|---|
| `.loop` + `.on-screen` | Sections marked `.loop` pause all descendant animation until the IntersectionObserver (threshold `.12`) adds `.on-screen`: `.loop:not(.on-screen) *{animation-play-state:paused!important}` | CSS rule; reference script (`loopObserver`, `threshold:.12`) |
| `.stage` (hero only) | Class on `section.hero.stage.loop`; no CSS rule for `.stage` — it is a JS pointer hook (cat repulsion on the hero) | markup `class="hero stage loop"`; script `stage.addEventListener("pointermove",moveCat)` |
| Entrance reveals | JS `element.animate()` from `opacity:.8;transform:translateY(28px)` to visible, `560ms`, `cubic-bezier(.22,1,.36,1)`, stagger `index*75ms` capped `180ms`, observer threshold `.13`; targets include `.headline .line`, `.pitch`, `.pad h2`, `.worklog li`, `.index a`, `.mosaic a`, `.steps details`, etc. | reference script (`enter()`, `entranceObserver`) |
| Motion kill-switches | `.tab-hidden *` and `.motion-off *` also pause animations; UI toggle `.motion-control` ("Pausar/Reanudar animaciones") persists `brandeame-motion` in localStorage; hidden/disabled when the system prefers reduced motion | CSS rule; script (`syncMotion`, `motionButton`) |
| Reduced motion (CSS) | `@media(prefers-reduced-motion:reduce){*,*:before,*:after{animation:none!important;transition:none!important}}` | media block |
| Reduced motion (JS) | `matchMedia("(prefers-reduced-motion: reduce)")` gates entrances, loops, clock second hand, and smooth scrolling via `motionAllowed()` | reference script |

Keyframes (name → effect; assigned selector):

| Keyframe | Effect | Assigned to | Source |
|---|---|---|---|
| `glide` | `to{transform:translateX(-100%)}` | `.ticker div` (`animation:glide 34s linear infinite`) | `@keyframes glide`, `.ticker div` |
| `spin` | `to{transform:rotate(360deg)}` | `.ticker svg` (14s), `.console-name svg` (13s) | `@keyframes spin`, assignments |
| `bob` | `translateY(1.8%) rotate(-2deg)` → `translateY(-2.2%) rotate(3deg)` | `.cat-float` (`3.4s ease-in-out infinite alternate`) | `@keyframes bob`, `.cat-float` |
| `twinkle` | `to{transform:scale(.74) rotate(24deg)}` | `.shiny` (1.6s), `.nova` (2s) | `@keyframes twinkle`, assignments |
| `tap` | rotate wiggle at 76% | `.pointer,.wordplay svg,.browser svg` (4.2s), `.web-mini svg` (2.6s) | `@keyframes tap`, assignments |
| `ringing` | ±2.5deg shakes at 76–82% | `.ring img` (`7s ease-in-out infinite`) | `@keyframes ringing`, `.ring img` |
| `wave-signal` | opacity `.32` → `1` | `.nearby path` (`1.65s … infinite alternate`) | `@keyframes wave-signal`, `.nearby path` |

GSAP or any other animation library: **not evidenced in reference** (the reference
uses CSS keyframes + WAAPI `element.animate()` + IntersectionObserver).

## 8. Responsive behavior (evidenced)

Breakpoints present in the reference CSS: `max-width:1000px`, `max-width:800px`,
`max-width:540px`, `max-width:375px`, `max-width:360px`, `max-width:350px`,
`max-width:340px`, `min-width:541px`, `min-width:801px and (max-height:650px)`,
`min-width:801px and (max-width:1100px)`, and `prefers-reduced-motion:reduce`
(source: `@media` blocks).

Verified changes:
- ≤1000px: `.wrap{width:91%}`, `.split{gap:5%}`, `.hero{min-height:min(74svh,740px)}` (source: `@media(max-width:1000px)` block).
- ≤800px: `:root{--nav:68px;--gap:4.5rem}`, `body{font-size:1.05rem}`, `.wrap{width:89%}`;
  `.split{grid-template-columns:1fr;gap:2.25rem}` with `.split p{max-width:54ch}`;
  hamburger `.menu-toggle` appears and `.top .nav` becomes an absolute dropdown panel
  (`font:400 2.4rem/.9 Poster` → display token per override, `background:var(--cream)`)
  (sources: `@media(max-width:800px)` block, `.menu-toggle`, `.top .nav`, `.top .nav.open`).
- A later `:root` override sets `--gap:3.65rem` at small widths (source: small-width `:root{--gap:3.65rem}`).
- `.studio-inner,.console-inner` collapse to one column (`grid-template-columns:1fr`) inside a media block
  (source: media rule `.studio-inner,.console-inner{…grid-template-columns:1fr…}`).
- Exact per-breakpoint values for every component beyond the above: **not evidenced**
  individually — consult the reference `@media` blocks rather than extrapolating a scale.

## 9. Accessibility (only what is evidenced)

- Skip link: `<a class="skip" href="#contenido">Saltar al contenido</a>`; `.skip:not(:focus)` is visually
  hidden, `.skip:focus{position:fixed;…;background:var(--lime);z-index:9999;padding:1rem}` (sources: markup, `.sr,.skip…`, `.skip:focus`).
- Visually-hidden utility: `.sr{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}` (source: `.sr` rule).
- Focus ring: `:focus-visible,button:focus-visible,summary:focus-visible,input:focus-visible,textarea:focus-visible{outline:3px dashed currentColor;outline-offset:5px}`;
  compare widget: `.compare:focus-within{outline:3px dashed var(--blue);outline-offset:6px}` (sources: focus rules).
- ARIA state patterns in markup: `aria-current="page"` on the active nav link (`.nav a[aria-current]`),
  `aria-pressed` on `.choices`/`.console-menu`/demo option buttons and `.motion-control`,
  `aria-expanded`/`aria-controls="principal"` on `.menu-toggle`, `aria-live="polite"` regions
  (`#demo-body`, `.sum-total` with `aria-atomic="true"`, `#service-info` with `aria-atomic="true"`),
  `role="group"` with `aria-label` on switchers, `aria-label` on the compare range
  ("Porcentaje visible del catálogo anterior") (sources: markup + reference script route handling).
- Decorative media is `aria-hidden="true"` with empty `alt=""` (hero cat/rays/shine, ticker, wordplay,
  clock face); meaningful images carry descriptive `alt` (e.g. `#product`, catalog cabinet) (source: markup).
- Native `<details>/<summary>` accordions, labelled range inputs (`<label for>` + `<output>`),
  and `<noscript>` fallbacks (demo guidance text; service section links) (source: markup).
- Reduced motion: CSS `@media(prefers-reduced-motion:reduce)` block plus the JS motion toggle (§7).
- Document language/head: `<html lang="es-PE">`, viewport meta, description meta (source: markup lines 285–291).
- Contrast ratios, target-size compliance beyond the evidenced `min-height` values (`.btn` 48px, `.talk` 44px),
  and keyboard interaction beyond native controls: **not evidenced in reference** — do not claim them.

## 10. Do not invent

- Colors, fonts (beyond §1 + the §0 override), spacing, radii, or shadows not listed above.
- A dark mode / `prefers-color-scheme` variant (verified absent, §2).
- GSAP or other libraries as "the reference behavior" (§7: CSS + WAAPI + IntersectionObserver).
- Contact data: the reference contact section shows WhatsApp/email as "Por confirmar"
  (source: markup `[data-contact]` placeholders) — never substitute invented values.
- Copy or sections beyond the inventory in §5.
