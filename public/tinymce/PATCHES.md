# Local TinyMCE compatibility patch

Upstream: TinyMCE 5.10.0 (2021-10-11). Original license and copyright remain in `tinymce.min.js` and `license.txt`.

2026-09-04: the bundled Sizzle `setDocument` iframe cleanup listener uses `pagehide` instead of `unload` on the `addEventListener` path. The callback still resets the cached selector document. It is safe to reset that cache when a page enters the back/forward cache; a later selector call selects its document again. Legacy `attachEvent` fallback is unchanged. Editor `beforeunload` unsaved-change/save handling is unchanged. No Permissions-Policy restrictions are relaxed, and no global browser APIs are overridden.

Reproduce the exact, guarded mechanical transformation with `node scripts/patch-tinymce-pagehide.cjs`. It is idempotent and rejects unknown vendor versions/patterns. When upgrading TinyMCE, review whether upstream still needs this patch; do not apply it blindly to another version. This compatibility patch does not replace a broader dependency/security upgrade.

References:

- [Sizzle upstream report](https://github.com/jquery/sizzle/issues/498)
- [Chrome unload deprecation and alternatives](https://developer.chrome.com/docs/web-platform/deprecating-unload)
