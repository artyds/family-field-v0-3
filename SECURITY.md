# Security

Family Field is local-first. The main risks are private data exposure and key mishandling.

## Do not commit

- Private keys (`*.key`) or public/private key pairs.
- `field.json` or any field snapshot containing thoughts and receipts.
- Relay inbox contents that include private bodies.
- Credentials, tokens, or machine-specific secrets.

## Reporting

Use GitHub private vulnerability reporting if available, or send a private message with the details. Do not post a public issue with keys, field contents, or personal data.

## Scope

This project has no accounts, payments, external network calls, or hosted services. If you find a way to make it contact external systems, move money, or trust an unsigned offer silently, please report it.

Thank you for keeping the ? public and the keys private.
