# PRIME — Visual Style Guide

This document records the approved visual direction for the PRIME website. Follow it when editing any page so the design stays consistent.

## Typography

- Display/headline font: **Anton**.
- Use Anton for every large page hero title and every section heading that uses the condensed display style.
- White and orange parts of a split heading must use the exact same font family, weight, and visual treatment. Color must not cause a font fallback.
- Body copy, descriptions, labels, and normal interface text use **Inter**.
- Do not apply Anton to paragraphs or descriptive copy.

## Colors and backgrounds

- Main page background: solid black.
- Keep the PRIME orange accent (approximately `#ff6600`) for emphasized words and selected interface details.
- Headline convention for split titles: first line white, second line orange.
- Avoid decorative orange background stains or glow patches unless explicitly requested.

## Buttons

- Small interactive controls should be compact, slim, and visually light.
- Do not force the same pill-shaped button treatment onto every button.
- Large hero calls-to-action should remain visually distinct and must not become oversized, crowded versions of the small buttons.
- Preserve the intended hierarchy between primary calls-to-action and small controls.

## Consistency checklist

Before finishing edits to a page:
1. Check the hero title and all large section headings.
2. Confirm white and orange title fragments use Anton consistently.
3. Confirm paragraphs and supporting copy use Inter.
4. Keep the background solid black and avoid unwanted orange glow/stain effects.
5. Check button sizes and shapes according to their role.
6. Preserve existing page functionality and responsive behavior.

## Recent visual work

- Unified display typography across page and section headings.
- Fixed the Scoreboard hero title colors: first line white, second line orange.
- Restored readable Inter typography for Scoreboard supporting copy.
- Corrected the Courts hero headline spacing.
- Added a shared heading-font lock so colored heading fragments do not fall back to Inter.
- Updated the shared theme cache references across the site pages.

The shared stylesheet is `css/prime-theme.css`. Prefer maintaining shared rules there rather than adding conflicting page-specific overrides.
