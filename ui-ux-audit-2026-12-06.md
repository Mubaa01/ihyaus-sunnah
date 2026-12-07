# ISP-PROJECT UI/UX Audit — 2026-12-06

## Audit status

This is a recommendation-only audit. No project files were modified during the audit. The strongest findings below are source-verified from the existing React/Vite project. Some parallel audit tracks could not access the selected device during their inspection; those areas are explicitly marked as requiring a follow-up pass rather than presented as confirmed defects.

## Overall assessment

The website has a recognizable green/gold visual direction and a substantial public/admin surface, but it is not yet release-ready by a world-standard quality-gate approach. The highest-impact issues are broken or inconsistent public journeys, incomplete mobile navigation semantics, motion without a reduced-motion strategy, likely contrast problems, undefined visual tokens, inconsistent responsive foundations, placeholder affordances, and visible encoding defects.

The recommended order is to restore trustworthy journeys first, then harden the shared shell and accessibility behavior, then consolidate the visual system and responsive behavior, and finally complete performance, forms, content, metadata, and search/share validation with direct evidence.

## P0 — Repair user journeys and route integrity

### 1. Majlis links currently lead users home instead of to the schedule

`src/Routes.jsx` redirects `/lectures` and `/lectures/:id` to `/`. Meanwhile, `MajlisSchedulePage.jsx` and `MajlisDetailsPage.jsx` generate and depend on those same URLs. The schedule/detail components are therefore unreachable through the public router, and a user following a Majlis link loses the intended task context.

Recommended approach: choose one canonical public route, mount the existing schedule and detail pages there, update internal links, and redirect legacy `/lectures` URLs to the canonical destination rather than silently redirecting to Home.

### 2. Donation status must be explicit

The Donation page component exists, but `/donate` is currently redirected to `/` and the public donation actions were removed. That is acceptable as a temporary product decision, but a silent redirect does not explain the status to a user who follows an old link or bookmark.

Recommended approach: either reactivate a working donation route when donations are supported, or provide a clear unavailable/coming-soon state with an alternative contact path. Avoid leaving users with no explanation.

### 3. Organization is a dead public destination

The public footer contains an Organization link to `/organization`, but the public route tree does not mount that page. The project contains an `OrganizationPage.jsx`, so this appears to be an orphaned route rather than an intentional omission.

Recommended approach: mount the page, or remove the footer link. Add a branded catch-all 404 route so unknown and retired URLs provide recovery links instead of a blank or confusing state.

### 4. Add route/link governance

The project has duplicate staff URL patterns (`/staff/:id` and `/staff/profile/:id`) and several page components that are not consistently reflected in primary navigation. Create a route inventory test that compares visible `Link`/`NavLink` targets and generated parameterized paths against the route tree. Include aliases, redirects, and refresh/direct-entry scenarios.

## P1 — Accessibility and shared-shell quality

### 5. Complete mobile navigation disclosure semantics

`Navbar.jsx` toggles the mobile drawer visually, but the trigger does not expose `aria-expanded` or `aria-controls`. The close button lacks an accessible name, and focus is not explicitly moved into the drawer or returned to the trigger. Multiple navigation landmarks also need deliberate labels.

Recommended approach: add a stable menu ID, `aria-expanded`, `aria-controls`, an accessible close name, Escape handling, focus entry/return behavior, and a skip link targeting the main content. Ensure the fixed header never obscures the focused or newly navigated heading.

### 6. Recheck the hero CTA contrast

`HeroSection.jsx` applies `btn-primary` together with `text-primary` on the same CTA. The shared primary button style uses a dark green background and white text, so the later text color may override the intended white foreground and create a low-contrast button.

Recommended approach: use one explicit foreground/background pair and verify computed contrast at normal, hover, focus, and responsive states. Add a contrast regression check for primary, gold, muted, status, and translucent-overlay combinations.

### 7. Support reduced motion

The home hero uses an autoplaying looping video. The interface also uses continuous logo animation and Framer Motion entry/hover effects without a documented `prefers-reduced-motion` branch.

Recommended approach: pause or remove decorative video and continuous motion for users who request reduced motion. Preserve all content and functionality while reducing movement.

### 8. Meet target-size and focus requirements

Audit icon buttons, menu controls, close controls, card actions, filter controls, and footer social controls against WCAG 2.2 target-size and focus-visibility requirements. Fixed navigation and overlays should be tested at keyboard focus and browser zoom.

## P1/P2 — Visual system and responsive foundations

### 9. Consolidate design tokens

The source uses many page-local values for radii, shadows, spacing, and typography. The active ProgramCard implementation differs from other cards, and the file retains a large commented duplicate implementation. The Programs page passes a `showcase` variant that the active card implementation does not appear to use.

Recommended approach: define a small documented token layer for colors, type scale, spacing, radii, shadows, content widths, and CTA heights. Remove the commented duplicate and either implement the showcase variant or stop passing it.

### 10. Resolve undefined Tailwind tokens

`tailwind.config.cjs` comments out several yellow tokens while source files still use classes such as `text-yellow-400`, `bg-yellow-400`, and `text-yellow-400Soft`. Missing utilities can silently remove expected accents and hover states.

Recommended approach: define every used token or replace each usage with an existing token. Add a build-time class/token audit so this cannot regress.

### 11. Normalize responsive breakpoints and layout utilities

The project mixes global CSS breakpoints with Tailwind `sm/md/lg/xl` behavior. The home highlights container uses `row-3`, which is not a standard Tailwind utility and does not communicate the apparent three-item layout. The fixed header spacer can also diverge from the actual header height between normal and scrolled states.

Recommended approach: test at 320, 375, 768, 1024, and 1280 CSS pixels. Replace `row-3` with an intentional grid/flex rule, standardize breakpoints, and align spacer/header heights.

### 12. Normalize card and page anatomy

Programs, staff, filters, and research surfaces use different radii, padding, shadows, and hover lifts for similar content types. This makes the site feel assembled from separate systems rather than one product.

Recommended approach: standardize card anatomy, image ratios, metadata placement, CTA treatment, focus states, and section spacing. Retain deliberate exceptions only when they communicate a real hierarchy difference.

### 13. Correct visible encoding defects

The audit identified mojibake in visible Arabic and punctuation content, including strings resembling `Ø¹Ù` and `â€¢`. This affects trust, typography, line wrapping, and the perceived quality of an educational institution site.

Recommended approach: normalize source files to UTF-8, correct affected content, and add a content/build check for common mojibake patterns.

### 14. Remove misleading placeholders

Footer social icons use `href="#"`, which creates a jump-to-top interaction without a real destination. Plain-text labels such as Public Majlis and Private Classes can also look like unavailable navigation options.

Recommended approach: use real destinations, or render unavailable items as explicitly non-interactive status text.

## Follow-up audits required before claiming completeness

Some independent tracks were blocked by device/workspace availability and could not make source-specific claims. The following areas need a direct evidence pass:

- Production bundle size, route-level loading, image/video/font delivery, caching, API retry behavior, and Core Web Vitals.
- Public/admin forms, validation, authentication transitions, loading/success/error/empty states, retry behavior, and destructive-action recovery.
- Semantic HTML, keyboard-only flows, screen-reader landmarks, labels, alt text, dialog behavior, RTL rendering, and computed contrast across all routes.
- Page metadata, canonical URLs, robots and sitemap behavior, JSON-LD, Open Graph/Twitter previews, heading hierarchy, and crawlability.

These are audit coverage gaps, not confirmed defects. They should be rechecked on the active project device before implementation priorities are expanded.

## Phased roadmap

### Phase 0 — Evidence and release guardrails

Inventory routes, links, assets, forms, metadata, and build output. Add checks for route targets, undefined design tokens, encoding defects, basic accessibility, and contrast. Record confirmed findings separately from access blockers.

### Phase 1 — Journey recovery

Restore or intentionally explain the Majlis and donation states. Resolve the Organization destination. Add a branded 404. Validate direct URLs, refreshes, legacy redirects, internal links, and analytics destinations.

### Phase 2 — Accessible shell and motion

Refactor the shared navigation disclosure, focus management, landmarks, skip link, header offset, Escape behavior, and reduced-motion behavior. Test keyboard-only operation, screen-reader navigation, zoom/reflow, and representative mobile widths.

### Phase 3 — Visual and responsive hardening

Consolidate tokens and card patterns. Normalize breakpoints and grids. Verify CTA, text, border, focus, and status contrast. Run visual regression at 320, 375, 768, 1024, and 1280 pixels.

### Phase 4 — Content, platform, and performance assurance

Rerun the blocked audits. Remediate verified loading/error/form/auth states, media/font delivery, caching, Core Web Vitals, metadata, robots, sitemap, canonical URLs, structured data, social previews, Arabic/RTL rendering, and content quality.

## Standards and references

[1]: https://www.w3.org/TR/WCAG22/ "Web Content Accessibility Guidelines (WCAG) 2.2"
[2]: https://www.w3.org/WAI/ARIA/apg/practices/landmark-regions/ "WAI-ARIA Authoring Practices — Landmark Regions"
[3]: https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/ "WAI-ARIA Authoring Practices — Menu Button Pattern"
[4]: https://web.dev/articles/vitals "Web Vitals"
[5]: https://developers.google.com/search/docs/specialty/ecommerce/help-google-understand-your-ecommerce-site-structure "Google Search Central — Understand Website Structure"
[6]: https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout/Responsive_Design "MDN — Responsive Design"

No implementation changes were made as part of this audit.
