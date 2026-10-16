---
name: qanoun-ui-design
description: Use for ANY Qanoun frontend/UI task - design, redesign, Lovable matching, responsive fixes, dashboards, forms, cards, filters, headers, footers, E-Orientation, Contratèque, Annuaire, Réservation, E-services, espace-pro, mon-espace, admin UI, visual corrections. Lovable is the visual source of truth; Qanoun is the functional source of truth.
---

# Qanoun UI design

## Core rule
- **Lovable = visual source of truth** whenever a Lovable reference (source, preview, screenshot) exists.
- **Qanoun = functional/business source of truth.** Never replace working Qanoun APIs, auth, routing, forms, payment logic, country/city logic or backend behavior with Lovable mock logic. Lovable is a prototype: copy how it looks, never how it "works".

## Look and feel
Professional, legal-tech, calm, trustworthy, polished, modern, premium but simple. It must NOT look like generic AI SaaS.
- Avoid: gratuitous gradients, random colors, heavy shadows, too many pills, oversized cards, stock dashboard patterns, invented decoration.
- Prefer: one spacing scale, one type hierarchy, restrained palette, coherent radii, same button heights, clean cards, deliberate whitespace, clear information hierarchy.
- Reuse what exists before inventing: the site's tokens/CSS, `public/img` assets (e.g. `bg_10.svg` icon background), and the shared pieces in `src/components/Lv` (ui, SpaceShell, SpaceFrame) and `src/components/Space`.

## Before coding (every UI task)
1. Read the existing Qanoun page/component.
2. Read the exact Lovable component or look at the screenshot, if one exists.
3. List the differences BEFORE editing.
4. List the files to change (smallest set). Do not touch unrelated files.
5. Preserve existing logic; change markup/classes around it.

## Lovable parity checklist
Compare page width, section order, vertical/horizontal spacing, typography (size, weight, line-height), buttons, cards, borders, radius, shadows, icons, images, filters, backgrounds, forms, mobile and tablet behavior. If the real Lovable source is available, do not approximate. "It compiles" is not "done".

## Visual verification loop
After a design change: run the page locally (or open staging), open the real page, capture it (browser pane / screenshot tools), compare with the reference, fix the remaining differences, repeat. Never rely on reading source only. If a login is needed and you may not enter credentials, say so and verify what is reachable (public/login pages, layout at each width) instead of claiming a full check.

## Responsive
Check important pages at 1920, 1440, 1366, 1024, 768, 430, 390, 375: no horizontal overflow, no clipped text, no overlaps, correct card widths, filters wrap, mobile sidebar/drawer works, buttons/images/footer/header correct.

## Functional safety (never break)
Real APIs, authentication, real routes, payment logic (Algeria/SATIM and international), country → city logic, Belgium support, Annuaire logic, booking logic, professional/client/admin flows. No mock business logic in real flows. Money: appointment/payment amounts are minor units, plan/subscription amounts major units.

## Repo specifics (Next 12 pages router)
- Spaces (admin, espace-pro, mon-espace) render in a shadow root (`LvRoot`) with Tailwind v4 output. After adding Tailwind classes in a new folder, add it to `tools/lovable-css/input.css` (`@source`) and run `cd tools/lovable-css && npm run build`.
- Public site CSS is hand-written and global; do not leak it into the spaces or the reverse.
- Commit with `--no-verify` only after running tsc, eslint (`--rule '{"prettier/prettier":"off"}'` to ignore CRLF noise) and `npx vitest run` by hand (the husky hook hangs here). Deploy to staging only through the kit's `app` phase (see memory), never production.

## When no reference exists
First write down: page hierarchy, sections, primary CTA, secondary actions, desktop structure, mobile structure. Then implement a polished Qanoun-consistent design.

## Done means
Functionality works; the reference was visually checked; responsive checked; no new console errors; typecheck, relevant tests and lint pass; unrelated functionality intact.

## Working style (cost-aware)
Be surgical. Read only the exact relevant files; never load lockfiles, generated files, `node_modules`, `.next`, `public/lovable/lv.css` or unrelated folders; do not paste large files. Large task: short plan first, then implement. Small task: inspect the relevant files and implement directly.
