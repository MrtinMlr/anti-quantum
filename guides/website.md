# How to make a website post-quantum

Short version: you change the TLS key exchange, not the site. Your certificate stays the same. Your code stays the same. The handshake picks a hybrid group that mixes the old elliptic-curve exchange with ML-KEM, so the session key stays secret unless both parts break.

The group is called X25519MLKEM768. It is the one browsers already offer by default, and it is the only hybrid group the IETF marks as Recommended in RFC 10024.

## Step 1: check your OpenSSL

Everything below depends on the TLS library your server links against. On most Linux servers that is OpenSSL.

```
openssl version
openssl list -tls-groups
```

You need OpenSSL 3.5 or later. Version 3.5.0 came out on April 8, 2025, and it is the first release with ML-KEM, ML-DSA, and SLH-DSA built in. It is a long-term release, supported until April 8, 2030. If `openssl list -tls-groups` shows X25519MLKEM768, you have it.

If you are on 3.0, you do not have it, and 3.0 is out of support since September 2026. Upgrade. There is no config trick that adds ML-KEM to an old library.

One caveat for regulated work: the FIPS-validated OpenSSL module is still 3.1.2, which predates all of this. OpenSSL submitted 3.5.4 for validation in October 2025 and the certificate is still pending as I write this. If your deployment must use a validated module, that is a wait, not a version bump.

## Step 2: nginx

Check what your nginx is linked against:

```
nginx -V 2>&1 | grep -i openssl
```

If it says OpenSSL 3.5 or later, you may already be done. OpenSSL 3.5 changed its default group list to put X25519MLKEM768 first, so nginx with `ssl_ecdh_curve auto` (or no directive at all) offers the hybrid group without any change from you.

If you want the intent visible in the config, set it in the `http` or `server` block:

```
ssl_protocols TLSv1.2 TLSv1.3;
ssl_conf_command Groups X25519MLKEM768:X25519:prime256v1;
```

`ssl_conf_command` needs nginx 1.19.4 or later. The list is in preference order. X25519MLKEM768 goes first. The classical groups after it are the fallback for old clients that do not know the hybrid group. Those clients still connect, and their sessions are not protected against harvest now, decrypt later. That is the trade you make for compatibility.

An older directive does the same job:

```
ssl_ecdh_curve X25519MLKEM768:X25519:prime256v1:secp384r1;
```

Always test before you reload:

```
nginx -t && sudo systemctl reload nginx
```

A misspelled group name makes OpenSSL reject the whole list and nginx refuses to start. That is why the test step is not optional.

Note: this only works for TLS 1.3. Post-quantum key exchange does not exist in TLS 1.2. Keep TLS 1.3 in your protocol list.

## Apache

Apache passes the same setting through to OpenSSL:

```
SSLOpenSSLConfCmd Groups X25519MLKEM768:x25519:secp256r1:secp384r1
```

Same rule: Apache must be built against OpenSSL 3.5 or later, and TLS 1.3 must be on.

## Caddy, Go, and Node

If you run Caddy, the fix is the upgrade. Caddy 2.10.0 and later negotiate the hybrid group by default. Do not add a `curves` line unless an old one is already there and pins classical groups. If one is there, delete it or name the group:

```
tls {
    curves x25519mlkem768 x25519
}
```

Go servers get it from the standard library. Go 1.24 and later offer X25519MLKEM768 by default in `crypto/tls`, as long as you leave `CurvePreferences` unset. If you set `CurvePreferences` by hand, include `tls.X25519MLKEM768` in the list.

Node.js is the same story through OpenSSL. Official builds of Node.js 24.5.0 and 22.20.0 bundle OpenSSL 3.5 and offer the hybrid group by default. Check what your build actually links with `node -p process.versions.openssl`. Builds linked to the system OpenSSL follow that OpenSSL instead.

## Cloudflare

If your site sits behind Cloudflare, the visitor side is already done. Cloudflare has negotiated X25519MLKEM768 on TLS 1.3 for all proxied sites since October 2022. There is no toggle to flip for this. If TLS 1.3 is on, it works.

The origin side is the part people miss. The connection from Cloudflare's edge to your origin server is a separate TLS connection, and it needs its own post-quantum support. In the dashboard, go to SSL/TLS, then Overview, and turn on Automatic key exchange. Cloudflare then prefers the hybrid group when your origin supports it and falls back when it does not.

To see what your traffic actually negotiates, open Analytics, then HTTP Traffic, and look at the TLS Key Exchange card. Requests labeled X25519MLKEM768 used the hybrid group. Requests labeled X25519 did not.

If your origin cannot negotiate the hybrid group yet, Cloudflare Tunnel is a way around it. The tunnel between `cloudflared` and Cloudflare's network uses post-quantum key agreement, so the origin never needs a public TLS endpoint at all.

## Step 3: verify it worked

Do not trust the config. Test the handshake.

```
openssl s_client -connect example.com:443 -servername example.com \
  -groups X25519MLKEM768 -brief </dev/null
```

This forces the client to offer only the hybrid group. If the handshake succeeds, the server supports it. The output shows a line like:

```
Negotiated TLS1.3 group: X25519MLKEM768
```

If it fails, the server does not support the group. Check the OpenSSL version first, then the config.

You can also check in a browser. In Chrome, open DevTools, go to the Security panel, and look at the key exchange for the main request. Firefox shows it under the Security tab of a request in the Network panel. You want to see X25519MLKEM768 there.

Cloudflare Radar has a browser check page that shows whether your own browser negotiates the hybrid group. That checks your browser, not your server, but it is a fast way to confirm your side of the connection.

## What can break

The hybrid ClientHello is bigger than a classical one, about 1,200 bytes of key share instead of 32. It usually splits across two packets. Most networks handle that fine. A small number of old middleboxes and firewalls drop the second packet or reject the handshake, and the connection fails. If you see a spike in failed connections after the change, that is the first thing to look at. The fix is usually to update the middlebox, not to drop the hybrid group.

Very old clients do not know the group at all. They fall back to the classical groups in your list and connect normally. That is by design. You cannot protect a client that does not support the algorithm.

Certificates are a separate job. Your RSA or ECDSA certificate stays as it is. Post-quantum certificates (ML-DSA) are not broadly trusted by browsers yet, and Cloudflare has said they are unlikely to be before 2027. Chrome plans to use Merkle Tree Certificates for post-quantum authentication instead of plain ML-DSA certificates in the root store. None of that blocks the key exchange work in this guide. Do the key exchange now and watch the certificate side over the next year or two.
