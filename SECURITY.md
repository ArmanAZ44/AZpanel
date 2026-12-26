# Security Policy

## Supported Versions

| Version | Supported |
| :--- | :---: |
| `4.0.x` | Yes |
| `< 4.0.0` | Upgrade recommended |

## Reporting a Vulnerability

If you discover a security issue in **AZ Panel**, please **do not** open a public issue with exploit details. Reach out directly via Telegram:

- Telegram: [t.me/ArmanAZPC](https://t.me/ArmanAZPC)
- GitHub: [@ArmanAZ44](https://github.com/ArmanAZ44)

Include reproduction steps, affected version, and potential impact. We aim to respond promptly and publish a fix before public disclosure.

## Hardening Recommendations

- Always run behind HTTPS on a custom domain (`FORCE_HTTPS=true`, `DOMAIN=your.domain.com`) or use the built-in TLS terminator on port `443`.
- Set a strong `PANEL_PASSWORD` (at least 12+ random characters) and consider changing `PANEL_PATH` from the default `/az`.
- Only set `TRUST_PROXY=true` when running behind a trusted reverse proxy (Cloudflare, Nginx, Caddy, Railway, or Replit).
- Keep `EXPORT_PLAINTEXT=false` (default) so every exported subscription is encrypted on the wire.
- Mount a persistent volume for `/data` (`BK_DATA_DIR`) and **never** commit `auth.json`, `state.json`, `users.json`, `*.pem`, `*.key`, or `.env` files to Git.
- Rotate `SUB_TOKEN` and Reality short IDs immediately if a link is leaked.
