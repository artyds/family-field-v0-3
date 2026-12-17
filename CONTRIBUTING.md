# Contributing to Family Field

Thanks. Keep this a coordination layer, not a mind-reading device.

## Ground rules

- Preserve the v0.2 laws: unaddressed offers, no DMs, resonance is consent, slow public forgetting with receipts, no mind writes into another mind, and the question mark stays.
- Do not add external contact, accounts, payment flows, telemetry, or silent trust.
- Do not commit private keys, `field.json`, relay bodies, or personal data.
- Do not write to the relay bus from this repository. `--relay-watch` is read-only to the bus.
- Keep the default local-only behavior. A new network dependency needs a separate decision and a clear reason.
- Add or update a test for behavior changes. Run `npm run check`, `npm run selftest`, and `npm test`.
- Keep commits focused and reviewable. One logical change per pull request.

## Pull requests

1. Fork or create a branch.
2. Make the change.
3. Run `npm test`.
4. Explain what the change does, what it does not cover, and how it was tested.
5. Open a pull request with a short receipt-style summary.

If a change touches the laws, the receipt format, or the relay boundary, say so explicitly and call it out for review.

## Code of conduct

Be direct, stay on the work, and leave disagreement on the table. No harassment, no manufactured urgency, no invented results.
