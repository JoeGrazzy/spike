# SPIKE Frontend Upgrade Progress — 1 January 2027

## Working copy and baseline

- The attached source archive is preserved unchanged. Work is being done in `spike_frontend_upgrade/spike_work/`.
- Baseline source: 30 HTML pages, 79 JavaScript files, and 86 CSS files.
- Baseline `npm run check`: passed.
- Baseline `npm test`: 367 tests passed and the Messages pages smoke test passed.

## Completed in this pass

- Fixed the SPIKE SVG icon URL, which had the `20270101-brand-v1` cache parameter appended twice across all 30 HTML pages. This also affected two Feed loader image references.
- Added a regression check to the brand icon test. It scans every page’s SVG icon `src` and `href` references and requires one version parameter.
- Re-ran the project suite: 368 tests passed, zero failed; the Messages pages smoke test passed.
- Re-ran the project validator: passed for 79 JavaScript files, 30 HTML pages, and 86 CSS files.
- Final URL sweep found no remaining duplicated cache-version query strings.

## Safe continuation order

1. Audit asset loading and stylesheet ownership by page group.
2. Profile actual rendered pages and network waterfalls before changing CSS cascade layers.
3. Consolidate only rules or dependencies whose ownership and behavior are verified; keep existing interaction contracts covered by tests.
4. Review responsive layouts and focus/keyboard behavior at representative viewport sizes.
5. Re-run the full automated suite and project validator after every page-group change.

The static source checks do not replace browser/device visual review. No production deployment or live authenticated user-flow verification is claimed by this update.
