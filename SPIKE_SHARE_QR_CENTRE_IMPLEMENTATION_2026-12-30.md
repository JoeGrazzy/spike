# SPIKE Share & QR Centre — implementation notes

Date: 30 December 2026

## Delivered in this frontend release
- Added `share-centre.html` as the single central Share & QR Centre page.
- Added six integrated sections: QR Studio, Universal Scanner, Messages & Backup, Media & Music, Files & Links, and Sharing Management.
- Added QR creation for HTTP(S) links, profile/friend URLs, short text, media links and a single-link collection landing page.
- Added QR SVG download and device sharing.
- Added camera scanning using `BarcodeDetector` where available, with `jsQR` fallback; gallery image scanning uses the same fallback.
- Scanner stops camera tracks on tab changes, page hiding and navigation. Scan results are previewed and never opened automatically.
- Added local-device QR history and clear-history control.
- Added Feed menu entry.

## Security and backend boundary
This is a frontend integration release. It does not claim to implement secure DM backup, DM restore, private attachment transfer, server-issued share tokens, access control, expiry, revocation, audit logs or recipient-bound transfers. The UI explicitly identifies those backend capabilities as not connected. QR codes contain the selected URL/text only; the app does not encode private DM data or encryption keys.

## Required next backend phase
1. Define and migrate a `share_transfers` table with owner, content reference, recipient policy, expiry, one-time state and revocation state.
2. Add authenticated RPC/Worker endpoints to create, resolve, consume and revoke shares, with server-side ownership checks and rate limits.
3. Add encrypted DM archive creation, recovery-key derivation, secure upload/download, integrity verification and restore transaction.
4. Add RLS policies and tests; never expose Supabase service-role credentials to browser code.

## Verification
Run `npm test` and `npm run check` from the project root.
