# SPIKE — Stage A Dependency & Release Baseline

**Baseline:** `SPIKE_PRIMARY_HEADERS_CENTRALISED_2027-01-01.zip`  
**Date:** 1 January 2027  
**Scope:** Documentation-only engineering baseline. No runtime code, page behaviour, database policy, or deployment configuration changed.

## Why this document exists

This inventory makes the current page loading order visible before any dependency, script-loading, CSS, or performance changes. The order below is the source order in each HTML document; it is not proof that every resource executes successfully in a real browser. Preserve it until browser traces and functional tests justify a specific change.

## Project-wide baseline

- 30 HTML pages; 78 JavaScript files checked by the project validator; 84 CSS files checked by the project validator.
- 289 automated tests passed; messaging-page smoke test passed; `npm run check` passed.
- The primary-header system is already centralised. Do not create another header framework.
- External stylesheet dependencies are called out where present; network availability and caching are not verified by static inspection.
- Inline scripts, dynamic imports, `import()` calls, and runtime-created resources may add dependencies not visible in the tables below.

## Page-by-page source dependency order

Each list is in HTML source order. `JS` is external script `src`; `CSS` is stylesheet `href`. Query strings are retained because they may be cache-version identifiers.

### `404.html`

- External scripts (6):
  1. `js/spike-theme-bootstrap.js`
  2. `js/spike-dialog.js?v=20261229-feedback-v7`
  3. `/js/theme.js`
  4. `js/spike-header-config.js?v=20270101-header-system-v2`
  5. `js/spike-header.js?v=20270101-header-system-v2`
  6. `js/spike-header-templates.js?v=20270101-header-system-v2`
- Stylesheets (4):
  1. `/css/spike-identity.css`
  2. `/css/spike-themes.css`
  3. `/css/spike-modern-finish.css`
  4. `css/spike-header-system.css?v=20270101-header-system-v2`

### `admin.html`

- External scripts (11):
  1. `js/spike-dialog.js?v=20261229-feedback-v7`
  2. `js/supabase.min.js`
  3. `js/spike-platform-bootstrap.js?v=android-single-device-20261124`
  4. `js/spike-theme-bootstrap.js`
  5. `js/theme.js`
  6. `js/spike-header-config.js?v=20270101-header-system-v2`
  7. `js/spike-header.js?v=20270101-header-system-v2`
  8. `js/spike-header-templates.js?v=20270101-header-system-v2`
  9. `js/spike-admin-dialogs.js`
  10. `js/spike-admin-controller.js?v=20261229-hybrid-v1`
  11. `js/spike-supabase-guard.js`
- Stylesheets (16):
  1. `css/spike-mobile-safe-area.css`
  2. `css/spike-global-page-authority.css`
  3. `css/spike-future-engine.css`
  4. `css/spike-spatial-experience-core.css`
  5. `css/spike-compact-premium.css`
  6. `css/spike-select-experience.css`
  7. `css/spike-admin-wallet-polish.css`
  8. `css/spike-admin-dialogs.css`
  9. `css/spike-admin-motion.css`
  10. `css/spike-admin-backend.css`
  11. `css/spike-admin-compact-intelligence.css`
  12. `https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@7.2.0/css/all.min.css`
  13. `css/spike-admin-hybrid.css?v=20261229-hybrid-v1`
  14. `css/spike-themes.css`
  15. `css/spike-modern-finish.css`
  16. `css/spike-header-system.css?v=20270101-header-system-v2`

### `feed.html`

- External scripts (41):
  1. `js/supabase.min.js`
  2. `js/spike-platform-bootstrap.js?v=android-single-device-20261124`
  3. `js/spike-post-publisher.js`
  4. `js/spike-feed-composer-core.js`
  5. `js/spike-feed-composer-media.js`
  6. `js/spike-feed-composer-view.js`
  7. `js/spike-feed-composer.js`
  8. `js/spike-loader-core.js`
  9. `js/spike-feed-loader.js`
  10. `js/spike-feed-supabase.js?v=20261229-account-mutes-1`
  11. `js/spike-social-actions.js?v=20261229-account-mutes-1`
  12. `js/spike-feed-features.js`
  13. `js/spike-theme-bootstrap.js`
  14. `js/spike-navigation.js`
  15. `js/spike-header-menu.js`
  16. `js/spike-universal-search.js?v=20261229-search-v1`
  17. `js/spike-display-formatters.js`
  18. `js/spike-notification-badges.js`
  19. `js/feed-runtime.js`
  20. `js/spike-notification-sound.js`
  21. `js/spike-share.js`
  22. `js/spike-feed-image-fallback.js`
  23. `js/spike-dialog.js?v=20261229-feedback-v7`
  24. `js/spike-identity.js`
  25. `js/spike-welcome.js`
  26. `js/spike-empty-state.js`
  27. `js/theme.js`
  28. `js/spike-header-config.js?v=20270101-header-system-v2`
  29. `js/spike-header.js?v=20270101-header-system-v2`
  30. `js/spike-header-templates.js?v=20270101-header-system-v2`
  31. `js/spike-adaptive-nav.js`
  32. `js/spike-surface-controls.js`
  33. `js/spike-experience.js`
  34. `js/spike-comment-keyboard.js`
  35. `js/spike-feedback-center.js`
  36. `js/spike-future-engine.js`
  37. `js/spike-spatial-experience-core.js`
  38. `js/spike-select-experience.js`
  39. `js/spike-feed-deep-links.js`
  40. `js/spike-supabase-guard.js`
  41. `js/spike-owner-admin-entry.js?v=20270101-admin-shield-v2`
- Stylesheets (22):
  1. `css/spike-feed-supabase.css`
  2. `css/spike-feed-signal-v5.css`
  3. `css/spike-feed-composer.css`
  4. `css/spike-social-actions.css`
  5. `css/feed-foundation-bundle.css`
  6. `https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@7.2.0/css/all.min.css`
  7. `css/feed-experience-bundle.css?v=20270101-admin-shield-v1`
  8. `css/spike-app-attribution.css`
  9. `css/spike-premium-loader.css`
  10. `css/spike-global-page-authority.css`
  11. `css/spike-future-engine.css`
  12. `css/spike-spatial-experience-core.css`
  13. `css/spike-compact-premium.css`
  14. `css/spike-select-experience.css`
  15. `css/spike-themes.css`
  16. `css/spike-modern-finish.css`
  17. `css/spike-platform-polish-v2.css`
  18. `css/spike-ui-consistency.css`
  19. `css/spike-feed-final-polish.css`
  20. `css/spike-header-system.css?v=20270101-header-system-v2`
  21. `/css/spike-brand-icon.css?v=20270101-brand-v1`
  22. `/css/spike-feed-header-layout-fix.css?v=20270101-feed-header-v3`

### `followers.html`

- External scripts (15):
  1. `js/supabase.min.js`
  2. `js/spike-platform-bootstrap.js?v=android-single-device-20261124`
  3. `js/spike-theme-bootstrap.js`
  4. `js/spike-navigation.js`
  5. `js/spike-loader-core.js`
  6. `js/spike-header-config.js?v=20270101-header-system-v2`
  7. `js/spike-header.js?v=20270101-header-system-v2`
  8. `js/spike-header-templates.js?v=20270101-header-system-v2`
  9. `js/spike-dialog.js?v=20261229-feedback-v7`
  10. `js/theme.js`
  11. `js/spike-social-connections.js`
  12. `js/spike-feedback-center.js`
  13. `js/spike-future-engine.js`
  14. `js/spike-select-experience.js`
  15. `js/spike-supabase-guard.js`
- Stylesheets (13):
  1. `css/spike-mobile-safe-area.css`
  2. `css/spike-connections-hub.css`
  3. `css/spike-android-fullscreen.css`
  4. `css/spike-global-page-authority.css`
  5. `css/spike-future-engine.css`
  6. `./css/spike-sci-fi-technology.css`
  7. `css/spike-mobile-compact-authority.css`
  8. `css/spike-compact-premium.css`
  9. `css/spike-select-experience.css`
  10. `https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@7.2.0/css/all.min.css`
  11. `css/spike-themes.css`
  12. `css/spike-modern-finish.css`
  13. `css/spike-header-system.css?v=20270101-header-system-v2`

### `following.html`

- External scripts (5):
  1. `js/spike-theme-bootstrap.js`
  2. `js/spike-dialog.js?v=20261229-feedback-v7`
  3. `js/spike-header-config.js?v=20270101-header-system-v2`
  4. `js/spike-header.js?v=20270101-header-system-v2`
  5. `js/spike-header-templates.js?v=20270101-header-system-v2`
- Stylesheets (3):
  1. `css/spike-themes.css`
  2. `css/spike-modern-finish.css`
  3. `css/spike-header-system.css?v=20270101-header-system-v2`

### `friends.html`

- External scripts (21):
  1. `js/supabase.min.js`
  2. `js/spike-platform-bootstrap.js?v=android-single-device-20261124`
  3. `js/spike-theme-bootstrap.js`
  4. `js/spike-navigation.js`
  5. `js/spike-dialog.js?v=20261229-feedback-v7`
  6. `js/spike-identity.js`
  7. `js/spike-loader-core.js`
  8. `js/spike-empty-state.js`
  9. `js/theme.js`
  10. `js/ui-fix.js`
  11. `js/premium-back.js`
  12. `js/spike-adaptive-nav.js`
  13. `js/spike-surface-controls.js`
  14. `js/spike-feedback-center.js`
  15. `js/spike-future-engine.js`
  16. `js/spike-select-experience.js`
  17. `js/spike-header-config.js?v=20270101-header-system-v2`
  18. `js/spike-header.js?v=20270101-header-system-v2`
  19. `js/spike-header-templates.js?v=20270101-header-system-v2`
  20. `js/spike-friends-controller.js`
  21. `js/spike-supabase-guard.js`
- Stylesheets (17):
  1. `https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@7.2.0/css/all.min.css`
  2. `css/perf.css`
  3. `css/premium-back.css`
  4. `css/spike-adaptive-nav.css`
  5. `css/spike-unified.css`
  6. `css/spike-mobile-safe-area.css`
  7. `css/spike-beauty.css`
  8. `css/spike-android-fullscreen.css`
  9. `css/spike-surface-controls.css`
  10. `css/spike-social-suite.css`
  11. `css/spike-themes.css`
  12. `css/spike-modern-finish.css`
  13. `css/spike-platform-polish-v2.css`
  14. `css/spike-friends-native.css`
  15. `css/friends-page-polish.css`
  16. `css/spike-connections-hub.css`
  17. `css/spike-header-system.css?v=20270101-header-system-v2`

### `help.html`

- External scripts (11):
  1. `js/spike-theme-bootstrap.js`
  2. `./js/spike-future-engine.js`
  3. `js/spike-header-config.js?v=20270101-header-system-v2`
  4. `js/spike-header.js?v=20270101-header-system-v2`
  5. `js/spike-header-templates.js?v=20270101-header-system-v2`
  6. `js/spike-navigation.js`
  7. `js/premium-back.js`
  8. `js/theme.js`
  9. `js/spike-feedback-center.js`
  10. `js/spike-dialog.js?v=20261229-feedback-v7`
  11. `js/spike-select-experience.js`
- Stylesheets (10):
  1. `css/premium-back.css`
  2. `css/spike-mobile-safe-area.css`
  3. `./css/spike-sci-fi-technology.css`
  4. `css/spike-mobile-compact-authority.css`
  5. `css/spike-compact-premium.css`
  6. `css/spike-select-experience.css`
  7. `https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@7.2.0/css/all.min.css`
  8. `css/spike-themes.css`
  9. `css/spike-modern-finish.css`
  10. `css/spike-header-system.css?v=20270101-header-system-v2`

### `index.html`

- External scripts (10):
  1. `js/spike-theme-bootstrap.js`
  2. `js/spike-dialog.js?v=20261229-feedback-v7`
  3. `js/supabase.min.js`
  4. `js/spike-platform-bootstrap.js?v=android-single-device-20261124`
  5. `js/theme.js`
  6. `js/spike-auth.js?v=20261228-password-reset-verified`
  7. `js/spike-entry-bootstrap.js`
  8. `js/spike-header-config.js?v=20270101-header-system-v2`
  9. `js/spike-header.js?v=20270101-header-system-v2`
  10. `js/spike-header-templates.js?v=20270101-header-system-v2`
- Stylesheets (6):
  1. `https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Manrope:wght@500;600;700;800&display=swap`
  2. `css/spike-themes.css`
  3. `css/spike-entry-v2.css?v=20261229-clean-entry-1`
  4. `css/spike-entry-signature.css?v=20261229-signature-single-screen-3`
  5. `css/spike-header-system.css?v=20270101-header-system-v2`
  6. `/css/spike-brand-icon.css?v=20270101-brand-v1`

### `launch.html`

- External scripts (6):
  1. `/js/spike-dialog.js?v=20261229-feedback-v7`
  2. `/js/supabase.min.js`
  3. `/js/spike-session-launch.js?v=20261229-loader-v2`
  4. `js/spike-header-config.js?v=20270101-header-system-v2`
  5. `js/spike-header.js?v=20270101-header-system-v2`
  6. `js/spike-header-templates.js?v=20270101-header-system-v2`
- Stylesheets (2):
  1. `/css/spike-session-launch.css?v=20261229-loader-v3`
  2. `css/spike-header-system.css?v=20270101-header-system-v2`

### `legal-center.html`

- External scripts (12):
  1. `js/spike-theme-bootstrap.js`
  2. `js/spike-loader-core.js`
  3. `js/theme.js`
  4. `js/spike-header-config.js?v=20270101-header-system-v2`
  5. `js/spike-header.js?v=20270101-header-system-v2`
  6. `js/spike-header-templates.js?v=20270101-header-system-v2`
  7. `js/spike-dialog.js?v=20261229-feedback-v7`
  8. `js/spike-navigation.js`
  9. `js/premium-back.js`
  10. `js/spike-surface-controls.js`
  11. `js/spike-feedback-center.js`
  12. `js/spike-select-experience.js`
- Stylesheets (18):
  1. `css/legal.css`
  2. `css/spike-unified.css`
  3. `css/spike-mobile-safe-area.css`
  4. `css/spike-beauty.css`
  5. `css/spike-android-fullscreen.css`
  6. `css/premium-back.css`
  7. `css/spike-surface-controls.css`
  8. `css/spike-ux-refinement.css`
  9. `css/spike-global-page-authority.css`
  10. `css/spike-touch-hover-guard.css`
  11. `css/ui-fix.css`
  12. `css/spike-mobile-compact-authority.css`
  13. `css/spike-compact-premium.css`
  14. `css/spike-select-experience.css`
  15. `https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@7.2.0/css/all.min.css`
  16. `css/spike-themes.css`
  17. `css/spike-modern-finish.css`
  18. `css/spike-header-system.css?v=20270101-header-system-v2`

### `legal.html`

- External scripts (5):
  1. `js/spike-theme-bootstrap.js`
  2. `js/spike-dialog.js?v=20261229-feedback-v7`
  3. `js/spike-header-config.js?v=20270101-header-system-v2`
  4. `js/spike-header.js?v=20270101-header-system-v2`
  5. `js/spike-header-templates.js?v=20270101-header-system-v2`
- Stylesheets (3):
  1. `css/spike-themes.css`
  2. `css/spike-modern-finish.css`
  3. `css/spike-header-system.css?v=20270101-header-system-v2`

### `message.html`

- External scripts (13):
  1. `js/supabase.min.js`
  2. `js/spike-platform-bootstrap.js?v=android-single-device-20261124`
  3. `js/spike-media-routing.js?v=dm-attachment-mime-20261228`
  4. `js/spike-theme-bootstrap.js`
  5. `js/theme.js`
  6. `js/spike-identity.js`
  7. `js/spike-navigation.js`
  8. `js/spike-header-config.js?v=20270101-header-system-v2`
  9. `js/spike-header.js?v=20270101-header-system-v2`
  10. `js/spike-header-templates.js?v=20270101-header-system-v2`
  11. `js/spike-dialog.js?v=20261229-feedback-v7`
  12. `js/spike-messages.js?v=dm-interaction-audit-20261228`
  13. `js/spike-supabase-guard.js`
- Stylesheets (15):
  1. `css/perf.css`
  2. `css/spike-identity.css`
  3. `css/spike-mobile-safe-area.css`
  4. `css/spike-messages.css`
  5. `css/spike-dm-polish.css?v=20261228-dm1`
  6. `https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@7.2.0/css/all.min.css`
  7. `css/spike-themes.css`
  8. `css/spike-modern-finish.css`
  9. `css/spike-conversation-refined.css?v=20261124`
  10. `css/spike-conversation-beautiful.css?v=20261124-beautiful-force2`
  11. `css/spike-dm-experience.css?v=20261229-compact-voice1`
  12. `css/spike-dm-message-polish.css?v=20261229-dm-gesture1`
  13. `css/spike-dm-message-meta-flow-fix.css?v=20261229-meta3`
  14. `css/spike-messages-identity-v4.css?v=20261229-identity-v4`
  15. `css/spike-header-system.css?v=20270101-header-system-v2`

### `messages.html`

- External scripts (12):
  1. `js/supabase.min.js`
  2. `js/spike-platform-bootstrap.js?v=android-single-device-20261124`
  3. `js/spike-theme-bootstrap.js`
  4. `js/theme.js`
  5. `js/spike-identity.js`
  6. `js/spike-navigation.js`
  7. `js/spike-header-config.js?v=20270101-header-system-v2`
  8. `js/spike-header.js?v=20270101-header-system-v2`
  9. `js/spike-header-templates.js?v=20270101-header-system-v2`
  10. `js/spike-dialog.js?v=20261229-feedback-v7`
  11. `js/spike-messages.js?v=dm-interaction-audit-20261228`
  12. `js/spike-supabase-guard.js`
- Stylesheets (12):
  1. `css/perf.css`
  2. `css/spike-identity.css`
  3. `css/spike-mobile-safe-area.css`
  4. `css/spike-messages.css`
  5. `css/spike-dm-polish.css?v=20261228-dm1`
  6. `https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@7.2.0/css/all.min.css`
  7. `css/spike-themes.css`
  8. `css/spike-modern-finish.css`
  9. `css/spike-platform-polish-v2.css`
  10. `css/spike-messages-identity-v4.css?v=20261229-identity-v4`
  11. `css/spike-messages-overflow-fix.css?v=20261229-overflow-fix`
  12. `css/spike-header-system.css?v=20270101-header-system-v2`

### `mfa.html`

- External scripts (10):
  1. `js/spike-theme-bootstrap.js`
  2. `js/spike-dialog.js?v=20261229-feedback-v7`
  3. `js/supabase.min.js`
  4. `js/spike-platform-bootstrap.js?v=android-single-device-20261124`
  5. `js/theme.js`
  6. `js/spike-header-config.js?v=20270101-header-system-v2`
  7. `js/spike-header.js?v=20270101-header-system-v2`
  8. `js/spike-header-templates.js?v=20270101-header-system-v2`
  9. `js/spike-mfa-challenge.js`
  10. `js/spike-supabase-guard.js`
- Stylesheets (3):
  1. `css/spike-themes.css`
  2. `css/spike-modern-finish.css`
  3. `css/spike-header-system.css?v=20270101-header-system-v2`

### `mutual-connections.html`

- External scripts (8):
  1. `./js/spike-future-engine.js`
  2. `js/spike-theme-bootstrap.js`
  3. `js/spike-header-config.js?v=20270101-header-system-v2`
  4. `js/spike-header.js?v=20270101-header-system-v2`
  5. `js/spike-header-templates.js?v=20270101-header-system-v2`
  6. `js/spike-feedback-center.js`
  7. `js/spike-dialog.js?v=20261229-feedback-v7`
  8. `js/spike-select-experience.js`
- Stylesheets (7):
  1. `./css/spike-sci-fi-technology.css`
  2. `css/spike-mobile-compact-authority.css`
  3. `css/spike-compact-premium.css`
  4. `css/spike-select-experience.css`
  5. `css/spike-themes.css`
  6. `css/spike-modern-finish.css`
  7. `css/spike-header-system.css?v=20270101-header-system-v2`

### `mutuals.html`

- External scripts (5):
  1. `js/spike-theme-bootstrap.js`
  2. `js/spike-dialog.js?v=20261229-feedback-v7`
  3. `js/spike-header-config.js?v=20270101-header-system-v2`
  4. `js/spike-header.js?v=20270101-header-system-v2`
  5. `js/spike-header-templates.js?v=20270101-header-system-v2`
- Stylesheets (3):
  1. `css/spike-themes.css`
  2. `css/spike-modern-finish.css`
  3. `css/spike-header-system.css?v=20270101-header-system-v2`

### `notifications.html`

- External scripts (23):
  1. `js/supabase.min.js`
  2. `js/spike-platform-bootstrap.js?v=android-single-device-20261124`
  3. `js/spike-theme-bootstrap.js`
  4. `js/spike-navigation.js`
  5. `js/spike-notification-sound.js`
  6. `js/spike-dialog.js?v=20261229-feedback-v7`
  7. `js/spike-identity.js`
  8. `js/spike-loader-core.js`
  9. `js/spike-empty-state.js`
  10. `js/theme.js`
  11. `js/spike-header-config.js?v=20270101-header-system-v2`
  12. `js/spike-header.js?v=20270101-header-system-v2`
  13. `js/spike-header-templates.js?v=20270101-header-system-v2`
  14. `js/premium-back.js`
  15. `js/spike-adaptive-nav.js`
  16. `js/ui-fix.js`
  17. `js/spike-surface-controls.js`
  18. `js/spike-feedback-center.js`
  19. `js/spike-future-engine.js`
  20. `js/spike-select-experience.js`
  21. `js/spike-display-formatters.js`
  22. `js/spike-notifications.js`
  23. `js/spike-supabase-guard.js`
- Stylesheets (27):
  1. `css/perf.css`
  2. `css/ui-fix.css`
  3. `css/premium-back.css`
  4. `css/spike-adaptive-nav.css`
  5. `css/spike-global-page-authority.css`
  6. `css/spike-unified.css`
  7. `css/spike-identity.css`
  8. `css/spike-mobile-safe-area.css`
  9. `css/spike-beauty.css`
  10. `css/spike-android-fullscreen.css`
  11. `css/spike-premium-loader.css`
  12. `css/spike-notifications-smart.css`
  13. `css/spike-surface-controls.css`
  14. `css/spike-onboarding-help-placement.css`
  15. `css/spike-future-engine.css`
  16. `./css/spike-sci-fi-technology.css`
  17. `css/spike-mobile-compact-authority.css`
  18. `css/spike-compact-premium.css`
  19. `css/spike-select-experience.css`
  20. `https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@7.2.0/css/all.min.css`
  21. `css/spike-themes.css`
  22. `css/spike-modern-finish.css`
  23. `css/spike-platform-polish-v2.css`
  24. `css/spike-ui-consistency.css`
  25. `css/spike-notifications-header-fix.css`
  26. `css/spike-notifications-mobile-refactor.css`
  27. `css/spike-header-system.css?v=20270101-header-system-v2`

### `password_reset.html`

- External scripts (9):
  1. `js/spike-theme-bootstrap.js`
  2. `js/spike-dialog.js?v=20261229-feedback-v7`
  3. `js/supabase.min.js`
  4. `js/spike-platform-bootstrap.js?v=20261229-auth-pages-v1`
  5. `js/theme.js`
  6. `js/spike-header-config.js?v=20270101-header-system-v2`
  7. `js/spike-header.js?v=20270101-header-system-v2`
  8. `js/spike-header-templates.js?v=20270101-header-system-v2`
  9. `js/spike-password-request.js?v=20261229-auth-pages-v2`
- Stylesheets (4):
  1. `https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap`
  2. `css/spike-themes.css`
  3. `css/spike-password-request.css`
  4. `css/spike-header-system.css?v=20270101-header-system-v2`

### `policy.html`

- External scripts (12):
  1. `js/spike-theme-bootstrap.js`
  2. `js/spike-navigation.js`
  3. `js/spike-loader-core.js`
  4. `js/theme.js`
  5. `js/spike-header-config.js?v=20270101-header-system-v2`
  6. `js/spike-header.js?v=20270101-header-system-v2`
  7. `js/spike-header-templates.js?v=20270101-header-system-v2`
  8. `js/spike-dialog.js?v=20261229-feedback-v7`
  9. `js/premium-back.js`
  10. `js/spike-surface-controls.js`
  11. `js/spike-feedback-center.js`
  12. `js/spike-select-experience.js`
- Stylesheets (18):
  1. `css/policy.css`
  2. `css/spike-unified.css`
  3. `css/spike-mobile-safe-area.css`
  4. `css/spike-beauty.css`
  5. `css/spike-android-fullscreen.css`
  6. `css/premium-back.css`
  7. `css/spike-surface-controls.css`
  8. `css/spike-ux-refinement.css`
  9. `css/spike-global-page-authority.css`
  10. `css/spike-touch-hover-guard.css`
  11. `css/ui-fix.css`
  12. `css/spike-mobile-compact-authority.css`
  13. `css/spike-compact-premium.css`
  14. `css/spike-select-experience.css`
  15. `https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@7.2.0/css/all.min.css`
  16. `css/spike-themes.css`
  17. `css/spike-modern-finish.css`
  18. `css/spike-header-system.css?v=20270101-header-system-v2`

### `profile.html`

- External scripts (27):
  1. `js/supabase.min.js`
  2. `js/spike-platform-bootstrap.js?v=android-single-device-20261124`
  3. `js/spike-cloudinary-storage.js`
  4. `js/spike-media-routing.js?v=20261229-cover-preview-v1`
  5. `js/spike-theme-bootstrap.js`
  6. `js/spike-navigation.js`
  7. `js/spike-identity.js`
  8. `js/spike-dialog.js?v=20261229-feedback-v7`
  9. `js/spike-loader-core.js`
  10. `js/theme.js`
  11. `js/spike-header-config.js?v=20270101-header-system-v2`
  12. `js/spike-header.js?v=20270101-header-system-v2`
  13. `js/spike-header-templates.js?v=20270101-header-system-v2`
  14. `js/ui-fix.js`
  15. `js/premium-back.js`
  16. `js/spike-adaptive-nav.js`
  17. `js/spike-surface-controls.js`
  18. `js/spike-cover-framing.js?v=20261229-rebuild-1`
  19. `js/spike-cover-service.js?v=20261229-rebuild-1`
  20. `js/spike-cover-studio.js?v=20261229-rebuild-1`
  21. `js/spike-profile-runtime.js?v=20261229-muted-blocked-manager-1`
  22. `js/spike-profile-editor.js`
  23. `js/spike-feedback-center.js`
  24. `js/spike-future-engine.js`
  25. `js/spike-spatial-experience-layout.js`
  26. `js/spike-select-experience.js`
  27. `js/spike-supabase-guard.js`
- Stylesheets (36):
  1. `css/perf.css`
  2. `css/ui-fix.css`
  3. `css/premium-back.css`
  4. `css/spike-adaptive-nav.css`
  5. `css/spike-surface-controls.css`
  6. `css/spike-unified.css`
  7. `css/spike-mobile-safe-area.css`
  8. `css/spike-beauty.css`
  9. `css/spike-android-fullscreen.css`
  10. `css/spike-premium-loader.css`
  11. `css/spike-ux-refinement.css`
  12. `css/spike-global-page-authority.css`
  13. `css/spike-touch-hover-guard.css`
  14. `css/spike-onboarding-help-placement.css`
  15. `css/spike-future-engine.css`
  16. `css/spike-spatial-experience-layout.css`
  17. `css/spike-spatial-structure.css`
  18. `./css/spike-sci-fi-technology.css`
  19. `css/spike-mobile-compact-authority.css`
  20. `css/spike-feed-profile-layout-repair.css`
  21. `css/spike-profile-control-centre.css`
  22. `css/spike-profile-modal-engine.css`
  23. `css/spike-compact-premium.css`
  24. `css/spike-profile-editor.css`
  25. `css/spike-profile-runtime.css`
  26. `css/spike-select-experience.css`
  27. `https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@7.2.0/css/all.min.css`
  28. `css/spike-social-suite.css`
  29. `css/spike-profile-underline-authority.css`
  30. `css/spike-themes.css`
  31. `css/spike-modern-finish.css`
  32. `css/spike-platform-polish-v2.css`
  33. `css/spike-profile-upgrade.css`
  34. `css/spike-profile-identity-v4.css?v=20261229-identity-v4`
  35. `css/spike-cover-studio.css?v=20261229-rebuild-1`
  36. `css/spike-header-system.css?v=20270101-header-system-v2`

### `recovery_password.html`

- External scripts (14):
  1. `js/supabase.min.js`
  2. `js/spike-platform-bootstrap.js?v=20261228-reset-session-verification`
  3. `js/spike-theme-bootstrap.js`
  4. `js/spike-navigation.js`
  5. `js/spike-dialog.js?v=20261229-feedback-v7`
  6. `js/spike-loader-core.js`
  7. `js/theme.js`
  8. `js/spike-header-config.js?v=20270101-header-system-v2`
  9. `js/spike-header.js?v=20270101-header-system-v2`
  10. `js/spike-header-templates.js?v=20270101-header-system-v2`
  11. `js/spike-surface-controls.js`
  12. `js/spike-feedback-center.js`
  13. `js/spike-select-experience.js`
  14. `js/spike-recovery-password.js?v=20261229-recovery-password-v1`
- Stylesheets (17):
  1. `css/spike-unified.css`
  2. `css/spike-mobile-safe-area.css`
  3. `css/spike-beauty.css`
  4. `css/spike-android-fullscreen.css`
  5. `css/spike-surface-controls.css`
  6. `css/spike-ux-refinement.css`
  7. `css/spike-global-page-authority.css`
  8. `css/spike-touch-hover-guard.css`
  9. `css/ui-fix.css`
  10. `css/spike-mobile-compact-authority.css`
  11. `css/spike-compact-premium.css`
  12. `css/spike-select-experience.css`
  13. `https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@7.2.0/css/all.min.css`
  14. `css/spike-themes.css`
  15. `css/spike-modern-finish.css`
  16. `css/spike-recovery-password.css?v=20261228-reset-ui`
  17. `css/spike-header-system.css?v=20270101-header-system-v2`

### `referrals.html`

- External scripts (9):
  1. `js/supabase.min.js`
  2. `js/spike-platform-bootstrap.js?v=android-single-device-20261124`
  3. `js/spike-theme-bootstrap.js`
  4. `js/spike-header-config.js?v=20270101-header-system-v2`
  5. `js/spike-header.js?v=20270101-header-system-v2`
  6. `js/spike-header-templates.js?v=20270101-header-system-v2`
  7. `js/spike-dialog.js?v=20261229-feedback-v7`
  8. `js/spike-feedback-center.js`
  9. `js/spike-supabase-guard.js`
- Stylesheets (5):
  1. `css/spike-global-page-authority.css`
  2. `css/spike-compact-premium.css`
  3. `css/spike-themes.css`
  4. `css/spike-modern-finish.css`
  5. `css/spike-header-system.css?v=20270101-header-system-v2`

### `room.html`

- External scripts (16):
  1. `js/supabase.min.js`
  2. `js/spike-platform-bootstrap.js?v=android-single-device-20261124`
  3. `js/spike-theme-bootstrap.js`
  4. `js/theme.js`
  5. `js/spike-identity.js`
  6. `js/spike-navigation.js`
  7. `js/spike-header-config.js?v=20270101-header-system-v2`
  8. `js/spike-header.js?v=20270101-header-system-v2`
  9. `js/spike-header-templates.js?v=20270101-header-system-v2`
  10. `js/spike-dialog.js?v=20261229-feedback-v7`
  11. `js/spike-room-chat.js`
  12. `js/spike-room-fullscreen.js`
  13. `js/spike-select-experience.js`
  14. `js/spike-room-features.js`
  15. `js/spike-room-bootstrap.js`
  16. `js/spike-supabase-guard.js`
- Stylesheets (12):
  1. `css/perf.css`
  2. `css/spike-identity.css`
  3. `css/spike-mobile-safe-area.css`
  4. `css/spike-select-experience.css`
  5. `css/spike-room-page.css`
  6. `css/spike-room-compact-premium.css`
  7. `css/spike-room-bottom-nav.css`
  8. `https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@7.2.0/css/all.min.css`
  9. `css/spike-themes.css`
  10. `css/spike-modern-finish.css`
  11. `css/spike-header-system.css?v=20270101-header-system-v2`
  12. `/css/spike-brand-icon.css?v=20270101-brand-v1`

### `rooms.html`

- External scripts (13):
  1. `js/supabase.min.js`
  2. `js/spike-platform-bootstrap.js?v=android-single-device-20261124`
  3. `js/spike-theme-bootstrap.js`
  4. `js/theme.js`
  5. `js/spike-identity.js`
  6. `js/spike-navigation.js`
  7. `js/spike-header-config.js?v=20270101-header-system-v2`
  8. `js/spike-header.js?v=20270101-header-system-v2`
  9. `js/spike-header-templates.js?v=20270101-header-system-v2`
  10. `js/spike-dialog.js?v=20261229-feedback-v7`
  11. `js/spike-select-experience.js`
  12. `js/spike-rooms-controller.js`
  13. `js/spike-supabase-guard.js`
- Stylesheets (11):
  1. `css/perf.css`
  2. `css/spike-identity.css`
  3. `css/spike-mobile-safe-area.css`
  4. `css/spike-rooms.css`
  5. `css/spike-rooms-compact-premium.css`
  6. `https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@7.2.0/css/all.min.css`
  7. `css/spike-select-experience.css`
  8. `css/spike-themes.css`
  9. `css/spike-modern-finish.css`
  10. `css/spike-header-system.css?v=20270101-header-system-v2`
  11. `/css/spike-brand-icon.css?v=20270101-brand-v1`

### `settings.html`

- External scripts (20):
  1. `js/supabase.min.js`
  2. `js/spike-platform-bootstrap.js?v=android-single-device-20261124`
  3. `js/spike-theme-bootstrap.js`
  4. `js/spike-navigation.js`
  5. `js/spike-dialog.js?v=20261229-feedback-v7`
  6. `js/spike-loader-core.js`
  7. `js/theme.js`
  8. `js/spike-header-config.js?v=20270101-header-system-v2`
  9. `js/spike-header.js?v=20270101-header-system-v2`
  10. `js/spike-header-templates.js?v=20270101-header-system-v2`
  11. `js/spike-mfa-settings.js`
  12. `js/spike-settings-controller.js`
  13. `js/spike-web-push.js?v=20261229-webpush2`
  14. `js/spike-settings-restrictions.js`
  15. `js/premium-back.js`
  16. `js/spike-surface-controls.js`
  17. `js/spike-feedback-center.js`
  18. `js/spike-future-engine.js`
  19. `js/spike-select-experience.js`
  20. `js/spike-supabase-guard.js`
- Stylesheets (22):
  1. `css/perf.css`
  2. `css/ui-fix.css`
  3. `css/premium-back.css`
  4. `css/spike-surface-controls.css`
  5. `css/spike-unified.css`
  6. `css/spike-mobile-safe-area.css`
  7. `css/spike-settings-restrictions.css`
  8. `css/spike-beauty.css`
  9. `css/spike-android-fullscreen.css`
  10. `css/spike-ux-refinement.css`
  11. `css/spike-global-page-authority.css`
  12. `css/spike-touch-hover-guard.css`
  13. `css/spike-onboarding-help-placement.css`
  14. `css/spike-future-engine.css`
  15. `./css/spike-sci-fi-technology.css`
  16. `css/spike-mobile-compact-authority.css`
  17. `css/spike-compact-premium.css`
  18. `css/spike-select-experience.css`
  19. `https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@7.2.0/css/all.min.css`
  20. `css/spike-themes.css`
  21. `css/spike-modern-finish.css`
  22. `css/spike-header-system.css?v=20270101-header-system-v2`

### `share.html`

- External scripts (13):
  1. `js/spike-theme-bootstrap.js`
  2. `js/spike-navigation.js`
  3. `js/spike-loader-core.js`
  4. `js/theme.js`
  5. `./js/spike-future-engine.js`
  6. `js/spike-header-config.js?v=20270101-header-system-v2`
  7. `js/spike-header.js?v=20270101-header-system-v2`
  8. `js/spike-header-templates.js?v=20270101-header-system-v2`
  9. `js/spike-dialog.js?v=20261229-feedback-v7`
  10. `js/premium-back.js`
  11. `js/spike-surface-controls.js`
  12. `js/spike-feedback-center.js`
  13. `js/spike-select-experience.js`
- Stylesheets (18):
  1. `css/spike-unified.css`
  2. `css/spike-mobile-safe-area.css`
  3. `css/spike-beauty.css`
  4. `css/spike-android-fullscreen.css`
  5. `css/premium-back.css`
  6. `css/spike-surface-controls.css`
  7. `css/spike-ux-refinement.css`
  8. `css/spike-global-page-authority.css`
  9. `css/spike-touch-hover-guard.css`
  10. `css/ui-fix.css`
  11. `./css/spike-sci-fi-technology.css`
  12. `css/spike-mobile-compact-authority.css`
  13. `css/spike-compact-premium.css`
  14. `css/spike-select-experience.css`
  15. `https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@7.2.0/css/all.min.css`
  16. `css/spike-themes.css`
  17. `css/spike-modern-finish.css`
  18. `css/spike-header-system.css?v=20270101-header-system-v2`

### `spike-tools.html`

- External scripts (14):
  1. `js/supabase.min.js`
  2. `js/spike-platform-bootstrap.js?v=android-single-device-20261124`
  3. `js/spike-theme-bootstrap.js`
  4. `js/spike-navigation.js`
  5. `js/theme.js`
  6. `js/spike-loader-core.js`
  7. `js/spike-header-config.js?v=20270101-header-system-v2`
  8. `js/spike-header.js?v=20270101-header-system-v2`
  9. `js/spike-header-templates.js?v=20270101-header-system-v2`
  10. `js/spike-dialog.js?v=20261229-feedback-v7`
  11. `js/spike-feedback-center.js`
  12. `js/spike-future-engine.js`
  13. `js/spike-select-experience.js`
  14. `js/spike-supabase-guard.js`
- Stylesheets (17):
  1. `css/perf.css`
  2. `css/ui-fix.css`
  3. `css/spike-mobile-safe-area.css`
  4. `css/spike-android-fullscreen.css`
  5. `css/spike-ux-refinement.css`
  6. `css/spike-touch-hover-guard.css`
  7. `css/spike-global-page-authority.css`
  8. `css/spike-unified.css`
  9. `css/spike-future-engine.css`
  10. `./css/spike-sci-fi-technology.css`
  11. `css/spike-mobile-compact-authority.css`
  12. `css/spike-compact-premium.css`
  13. `css/spike-select-experience.css`
  14. `https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@7.2.0/css/all.min.css`
  15. `css/spike-themes.css`
  16. `css/spike-modern-finish.css`
  17. `css/spike-header-system.css?v=20270101-header-system-v2`

### `user-profile.html`

- External scripts (17):
  1. `js/supabase.min.js`
  2. `js/spike-platform-bootstrap.js?v=android-single-device-20261124`
  3. `js/spike-theme-bootstrap.js`
  4. `js/spike-navigation.js`
  5. `js/spike-dialog.js?v=20261229-feedback-v7`
  6. `js/spike-identity.js`
  7. `js/spike-loader-core.js`
  8. `js/theme.js`
  9. `js/spike-header-config.js?v=20270101-header-system-v2`
  10. `js/spike-header.js?v=20270101-header-system-v2`
  11. `js/spike-header-templates.js?v=20270101-header-system-v2`
  12. `js/premium-back.js`
  13. `js/spike-surface-controls.js`
  14. `js/spike-feedback-center.js`
  15. `js/spike-future-engine.js`
  16. `js/spike-select-experience.js`
  17. `js/spike-supabase-guard.js`
- Stylesheets (23):
  1. `css/perf.css`
  2. `css/spike-unified.css`
  3. `css/spike-identity.css`
  4. `css/spike-mobile-safe-area.css`
  5. `css/spike-beauty.css`
  6. `css/spike-android-fullscreen.css`
  7. `css/premium-back.css`
  8. `css/spike-premium-loader.css`
  9. `css/spike-surface-controls.css`
  10. `css/spike-ux-refinement.css`
  11. `css/spike-global-page-authority.css`
  12. `css/spike-touch-hover-guard.css`
  13. `css/ui-fix.css`
  14. `css/spike-onboarding-help-placement.css`
  15. `css/spike-future-engine.css`
  16. `./css/spike-sci-fi-technology.css`
  17. `css/spike-mobile-compact-authority.css`
  18. `css/spike-compact-premium.css`
  19. `css/spike-select-experience.css`
  20. `https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@7.2.0/css/all.min.css`
  21. `css/spike-themes.css`
  22. `css/spike-modern-finish.css`
  23. `css/spike-header-system.css?v=20270101-header-system-v2`

### `view_user.html`

- External scripts (5):
  1. `js/spike-theme-bootstrap.js`
  2. `js/spike-dialog.js?v=20261229-feedback-v7`
  3. `js/spike-header-config.js?v=20270101-header-system-v2`
  4. `js/spike-header.js?v=20270101-header-system-v2`
  5. `js/spike-header-templates.js?v=20270101-header-system-v2`
- Stylesheets (3):
  1. `css/spike-themes.css`
  2. `css/spike-modern-finish.css`
  3. `css/spike-header-system.css?v=20270101-header-system-v2`

### `wallet.html`

- External scripts (16):
  1. `js/supabase.min.js`
  2. `js/spike-platform-bootstrap.js?v=android-single-device-20261124`
  3. `js/spike-wallet-readonly.js`
  4. `js/spike-purchase-flow.js`
  5. `js/spike-theme-bootstrap.js`
  6. `js/theme.js`
  7. `js/spike-header-config.js?v=20270101-header-system-v2`
  8. `js/spike-header.js?v=20270101-header-system-v2`
  9. `js/spike-header-templates.js?v=20270101-header-system-v2`
  10. `js/spike-financial-requests.js`
  11. `js/spike-dialog.js?v=20261229-feedback-v7`
  12. `js/spike-feedback-center.js`
  13. `js/spike-future-engine.js`
  14. `js/spike-spatial-experience-core.js`
  15. `js/spike-select-experience.js`
  16. `js/spike-supabase-guard.js`
- Stylesheets (12):
  1. `css/spike-wallet-readonly.css`
  2. `css/spike-mobile-safe-area.css`
  3. `css/spike-global-page-authority.css`
  4. `css/spike-future-engine.css`
  5. `css/spike-spatial-experience-core.css`
  6. `css/spike-compact-premium.css`
  7. `css/spike-select-experience.css`
  8. `css/spike-wallet-coin-bonus.css`
  9. `https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@7.2.0/css/all.min.css`
  10. `css/spike-themes.css`
  11. `css/spike-modern-finish.css`
  12. `css/spike-header-system.css?v=20270101-header-system-v2`

## High-priority measurement targets

| Page | Source scripts | Stylesheets | Why inspect first |
|---|---:|---:|---|
| `feed.html` | 41 | 22 | Largest visible script stack; composer, loader, realtime, navigation and owner-entry dependencies. |
| `profile.html` / `user-profile.html` | See page entry above | See page entry above | Profile editor, cover upload and media lifecycle must be traced before consolidation. |
| `notifications.html` | Source inventory above | Source inventory above | Realtime badge/count ownership and BFCache restoration. |
| `messages.html` / `messages*.html` | Source inventory above | Source inventory above | Conversation controller, presence, attachments and keyboard viewport lifecycle. |

These counts are source references, not unique network requests, runtime execution counts, or proof of dead code. They are not deletion targets.

## Safe dependency-change rules

1. Identify the page entry point and its exact ordered dependencies.
2. Trace static imports, dynamic imports, global reads/writes, event listeners and runtime-created resources.
3. Capture a browser network/console/performance trace on Android Chrome and a desktop browser.
4. Change one dependency or one page at a time; do not combine broad `async`/`defer` edits with CSS cleanup.
5. Add a regression test for the specific ordering or readiness contract.
6. Run `npm test` and `npm run check`; then run the page smoke and device acceptance checks.
7. Keep a rollback point and record what was source-tested versus browser/device-tested.

## Android Chrome acceptance matrix

Run on a real Android device using the production-like staging build. Record device model, Android version, Chrome version, build identifier, account role, result and evidence. Test narrow and regular phone widths.

| Area | Required checks |
|---|---|
| Entry/auth | Cold launch, existing session, login, logout, password recovery, MFA and safe redirect. |
| Feed | Initial load, pull/scroll, pagination, realtime update, retry, composer, audience, camera, gallery, file picker, upload failure and draft recovery. |
| Profile | Own/other profile, edit/save/cancel, cover preview/crop/upload retry, media and privacy controls. |
| Messages | Inbox/thread, send/receive, delivery/read/presence, realtime reconnect, long thread, attachments, voice note, action sheets and keyboard open/close. |
| Rooms | Create/join/leave, host controls, chat, appearance persistence, fullscreen, navigation and reconnect. |
| Discover/search/QR | Search tabs/results, SP ID, QR generate/scan, invalid/expired payload, permissions and safe deep links. |
| Notifications | Counts, read/unread, filters, deep links, push opt-in, realtime reconnect and BFCache return. |
| Friends | Request/accept/decline/cancel, unfriend, block/unblock, mutual/follower lists with two test accounts. |
| Wallet/settings | Read-only boundaries, verified actions, duplicate-submit protection, save persistence, unsupported controls and privacy settings. |
| Admin Shield | Correct owner active state, non-owner denied state, server/database authorization, MFA, confirmations and audit trail. |
| Global shell | Header alignment, five-destination navigation, safe areas, bottom-nav clearance, dialogs, focus, screen rotation and back navigation. |
| Resilience | Offline/reconnect, slow network, app background/foreground, BFCache restore, camera/file permission denial and low-memory reload. |

## Release checklist

- [ ] Change scope and affected page owners documented.
- [ ] Automated regression tests added/updated.
- [ ] `npm test` passes.
- [ ] `npm run check` passes.
- [ ] ZIP integrity and expected file inventory verified.
- [ ] Android Chrome acceptance matrix completed on staging.
- [ ] Browser console/network errors reviewed.
- [ ] Backend/RLS/migration checks completed when a change touches backend behaviour.
- [ ] Rollback artifact retained.
- [ ] Release notes distinguish source, browser, device, backend and deployment verification.
- [ ] Production deployment only after explicit approval.

## Not verified by this Stage A pass

- Real-device Android Chrome acceptance.
- Authenticated browser end-to-end flows.
- Live Supabase migration history, RLS policies and production storage behaviour.
- Cloudflare production deployment or live response headers.
- Runtime coverage of scripts/styles or actual performance bottlenecks.

## Next build sequence

1. **Stage B1 — Feed startup reliability:** instrument required dependency readiness, visible safe error/retry states and startup recovery without changing execution order.
2. **Stage B2 — Critical user flows:** validate Messages, Profile, Notifications and Friends using real browser/device sessions.
3. **Stage C — Shared visual tokens and page shell:** only after screenshot baselines and component ownership are recorded.
4. **Stage D — Rooms, Search/QR, Settings, Wallet and Admin Shield:** targeted end-to-end checks and fixes.
5. **Stage E — Performance and cleanup:** measure before deferring scripts, merging CSS or removing assets.
6. **Stage F — Release:** full verification, rollback, staging sign-off and explicit deployment approval.
