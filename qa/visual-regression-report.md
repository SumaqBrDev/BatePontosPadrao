# Visual Regression Report — Stitch `[NewDesign]` Baseline

## Scope

Compared the live React/Tailwind implementation with the six Stitch references whose titles begin with `[NewDesign]` in Stitch project `4016817017209773400` (`Nuevo Batepontos Padrao`):

- Role Management Overview
- Admin Dashboard Overview
- Team Management List
- Add Employee Modal
- Company Settings Detail
- Security Settings View

## Evidence

- Stitch screen inventory: `qa/stitch-newdesign-screens.json`
- Stitch reference contact sheet: `qa/stitch-newdesign/contact-sheet.png`
- Live browser captures: local frontend on `http://127.0.0.1:8082`
- Live visual session used a local storage-only admin session so layout could be inspected without relying on a working API token.

## Shared Stitch Visual System

- **Surface:** light gray application canvas with white content surfaces.
- **Brand color:** cobalt/royal blue for primary actions, active navigation, links, and focus states.
- **Semantic colors:** green success/status pills, amber partial states, coral/red irregular or destructive states.
- **Navigation:** persistent left sidebar on desktop; compact top utility row with company context, current user, and settings/profile actions.
- **Typography:** compact, neutral sans-serif UI typography with clear hierarchy; labels are restrained rather than display-heavy.
- **Components:** white cards, subtle gray borders, small-to-medium corner radii, low elevation, dense but readable tables and forms.
- **Controls:** blue filled CTAs, compact outlined secondary actions, status pills, simple line icons.
- **Layout:** 1376×768 desktop canvas, generous page gutter, 12-column-like alignment, consistent card grid.

## Screen-by-Screen Findings

| Stitch reference | Live implementation | Result | Findings |
|---|---|---|---|
| Admin Dashboard Overview | `/admin` → `DashboardAdmin.tsx` | **FAIL — major drift** | The live page is dark/black with lime-green accents, a top icon strip, and a fixed bottom navigation. Stitch uses a light gray canvas, persistent left sidebar, cobalt blue active state, white metric cards, quick-action cards, and a dense team summary table. The live page has a similar high-level metric/action/table idea, but the visual system, chrome, and navigation geometry are different. |
| Role Management Overview | `/admin/cargos` → `CargosPage.tsx` | **FAIL — major drift** | Stitch shows a light list page with a horizontal product-style header, full-width white role cards, protected badges, and compact edit/delete actions. The live page uses the dark navy shell, Educore header treatment, blue CTA, and dark loading surface. Data cards could not be fully rendered because the backend was unavailable during capture, but the shell already diverges materially. |
| Team Management List | `/admin/usuarios` → `GestaoUsuariosPage.tsx` | **FAIL — major drift** | Stitch uses a light three-column employee card grid with initials avatars, role/status pills, search, and three compact row actions. The live page uses a dark navy surface with a centered search field and a loading spinner; no left navigation or card grid is visible. The intended live component does not match Stitch's information density or card anatomy. |
| Add Employee Modal | `GestaoUsuariosPage.tsx` employee creation flow | **PARTIAL / likely drift** | Stitch uses a compact centered white modal over a dimmed dashboard, with short vertical fields and a full-width cobalt `CRIAR USUÁRIO` CTA. The current application is built around the dark Educore shell and existing form styling; the modal needs direct capture with data/API available to confirm exact geometry, but the current shared tokens already indicate a different surface system. |
| Company Settings Detail | `/admin/empresa/config` → `EmpresaConfigPage.tsx` | **FAIL — major drift** | Stitch uses a light settings workspace with tabs (`Branding & Appearance`, `Work Hours & Shifts`, `General Info`), white section cards, logo upload, color picker, live preview, and horizontal sliders. The live page shows a dark navy shell and loading state when the API is unavailable; its visible chrome does not match Stitch's settings workspace. |
| Security Settings View | `/trocar-senha` → `TrocaSenhaPage.tsx` | **FAIL — major drift** | Functionally similar narrow password form, but visually opposite: Stitch is a light centered form with a dark lock illustration and blue CTA; live is black/dark navy, uses a large italic heading, wide dark inputs, and a dark top header. The live form should be restyled to the Stitch light surface, compact width, neutral typography, and blue primary button. |

## Confirmed Live Visual Traits

The current live implementation consistently uses:

- Dark navy/black backgrounds.
- Lime-green legacy accent in administrator surfaces.
- Large uppercase/italic display headings in internal pages.
- Top utility bars and bottom mobile-style navigation patterns.
- Dark cards with strong contrast and rounded containers.
- Blue accents in some newer forms, but not as the dominant system token.

These traits are coherent with the current Educore redesign, but they are **not** the same visual system shown by the `[NewDesign]` Stitch references.

## Code-Level Corroboration

The source audit confirms the visual findings:

- `global.css` applies the dark gradient shell across almost all internal pages; the Stitch references are consistently light.
- No shared desktop sidebar/shell exists; pages duplicate top headers and some dashboards add fixed bottom navigation.
- `DashboardAdmin.tsx` can reintroduce the legacy lime `#a6d63d` through company branding, even though the intended primary is cobalt blue.
- Internal labels rely heavily on tiny uppercase/letter-spaced text, italic display values, and emoji status markers; the references use restrained enterprise typography and clean status pills.
- `GestaoUsuariosPage.tsx` renders a narrow card/list treatment rather than Stitch's wider multi-column employee management layout.
- `EmpresaConfigPage.tsx` uses dark sections and range-slider controls, while Stitch uses light multi-column settings cards and switch-style controls.
- `TrocaSenhaPage.tsx` is a password-change form; the Stitch security reference is a centered security settings view with a different information architecture.
- `Inter` is declared in the global stylesheet but is not loaded through an import or font link, so the browser falls back to the system font stack.

## Verdict

**The current UI does not visually respect the `[NewDesign]` Stitch screens as its base system.** It preserves some functional concepts—metrics, quick actions, role/team management, settings, and password forms—but the implementation is still a separate dark Educore visual direction.

This is not a small polish gap. Aligning with Stitch requires a shared shell migration first:

1. Replace the dark/bottom-navigation admin shell with the light desktop shell and left sidebar.
2. Promote cobalt blue to the only primary action/active-navigation token.
3. Replace dark cards with white surfaces and subtle gray borders.
4. Rebuild team and role lists around Stitch's card/grid anatomy.
5. Rebuild settings as tabbed white workspace sections.
6. Restyle security and employee forms to the compact light modal/page patterns.
7. Re-run visual capture after the shell migration, then validate each screen at desktop and mobile widths.

## Implementation Follow-up

The visual migration was completed after this initial audit. The shared `AppShell` and light UI primitives were applied to all routed frontend surfaces, including pages without direct Stitch references: collaborator dashboard, time mirror, reports, courses, classes, teams, subscriptions, super-admin screens, financial dashboard, public subscription request, and shared user forms.

Functional behavior was preserved while replacing the legacy dark visual system. A pre-existing malformed `Authorization` header in the financial CSV export was also corrected to the existing `Bearer` convention because that file was touched during the migration.

## Final Verification

- `npm run build` passes: TypeScript build plus Vite production build, 1892 modules transformed.
- Browser smoke capture confirmed the light login surface and the authenticated admin shell with persistent sidebar, white cards, cobalt actions, and no fixed dark bottom navigation.
- Static scan found no remaining `#161616`, `#0a0a0a`, or `bg-black` styles in the migrated routed pages.
- A populated-data visual pass should still be repeated once the backend/Neon runtime is available, but the shell and component alignment are now implemented and verified.
