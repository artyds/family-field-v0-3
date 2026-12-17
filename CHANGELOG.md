# Changelog

## 0.3.1 — 2026-12-17

- Fixed `--relay-watch` dedupe: replaced hash-ordering with field-based dedupe so new envelopes cannot be skipped.
- Added `TELEPATHY_RELAY_INBOX` for tests and alternate inboxes.
- Hardened `--relay-watch`: skips directories/symlinks, caps files at 500 per pass, skips files over 256 KiB, and warns once when the cap is reached.
- Added relay-watch and selftest coverage.
- Full selftest: 10/10 PASS.

## 0.3.0 — 2026-12-13

- Fixed `--demo` so each voice passes explicit frequencies.
- Added hash-chained receipts and `--verify`.
- Added signed offers with `--key`, `VERIFIED` / `UNSIGNED` labels, and `--newseat`.
- Added atomic multi-process field writes.
- Added `--relay-watch` (id + title only, never body, read-only to the bus).
- Full selftest: 10/10 PASS.

## v0.2 laws

Preserved unchanged. The v0.2 file stays sealed; this is fix-forward.
