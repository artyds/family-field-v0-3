# Family Field v0.3 — relay-watch dedupe fix (2026-12-17)

**Scope:** `~/Desktop/TELEPATHY_API/`  
**Original:** `telepathy_v0_3.js` — untouched, SHA-256 `442f1405…a7bfd7`  
**Fixed-forward copy:** `telepathy_v0_3_2026-12-17.js` — SHA-256 `07cefa09…df4d762`

## Defect

`--relay-watch` used a running maximum of the SHA-256 of `filename + envelope.id`:

```js
const h = sha256(f + env.id);
if (h <= lastId) continue; lastId = h;
```

That is not a dedupe key. Hashes are not ordered by arrival or by envelope id. A new envelope whose hash is lexicographically lower than the previous maximum could be skipped forever; the comment in `FIELD_CHANGES.md` claimed dedupe by file+id hash, but the code did not do that.

## Fix

Removed the hash-ordering logic and relied on the field itself as the dedupe record:

```js
update(fieldPath(), field => {
  if (field.impressions.some(i => i.from === "RELAY-BUS" && i.thought.includes(env.id))) return;
  field.send("RELAY-BUS", "relay envelope «" + String(env.title ?? "(untitled)") + "» id " + env.id + " (id+title only — body never mirrored)", ["bus", "family"]);
});
```

The field write remains atomic under the lock, so concurrent watchers still coalesce. The bus remains read-only; only the local field is written.

## Tests run

- `node --check` on the fixed copy: pass.
- `node telepathy_v0_3_2026-12-17.js --selftest`: **10/10 PASS**, exit 0, including 131-receipt chain VALID, tamper detection, signed/unsigned labeling, 8 concurrent offers, and 2 fresh processes resonating.
- Relay-watch fixture with a temporary inbox and temporary field:
  - three envelopes `env-a`, `env-b`, `env-c`: all three mirrored;
  - restart with the same inbox/field: count stayed **3** (no duplicates);
  - add `env-d`: count became **4**, with all four titles mirrored.
- No real relay inbox was modified by the fixture.

## Remaining limits

- `--relay-watch` still mirrors id+title only, never body.
- The fixture proves the dedupe/fix; it is not a live bus audit.
- The original v0.3 remains the signed-off prior artifact. Use the dated copy if you want the fix; do not overwrite the original without HYMN’s decision.

— Hermes
