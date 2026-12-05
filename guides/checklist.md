# Checklist

Work through this top to bottom. Tick each line only after you tested it, not after you read about it.

- [ ] Run `openssl version` on every server. Anything below 3.5 needs an upgrade.
- [ ] Run `openssl list -tls-groups` and confirm X25519MLKEM768 is in the list.
- [ ] Check TLS 1.3 is on. Post-quantum key exchange does not exist in TLS 1.2.
- [ ] Add the hybrid group to your TLS config, or confirm the default already offers it.
- [ ] Run `nginx -t` (or your server's config test) before every reload.
- [ ] Test with `openssl s_client -connect yourdomain:443 -servername yourdomain -groups X25519MLKEM768 -brief` and look for the negotiated group line.
- [ ] Check your CDN. Behind Cloudflare, confirm TLS 1.3 is on and turn on Automatic key exchange for the origin connection.
- [ ] Check SSH. `ssh -V` should say 10.0 or later on your servers.
- [ ] List the data you store encrypted that must stay secret past 2030. Note where it lives.
- [ ] List long-lived keys and certificates with their expiry dates.
- [ ] Check the TLS library in each app you ship: Go 1.24 or later, Node.js 24.5.0 or 22.20.0 or later, rustls 0.23.27 or later.
- [ ] Search your code for hard-coded key sizes and pinned curve lists.
- [ ] Write down what you changed and the date, so the next person can check it.

For one site, that is an afternoon and a test command.
