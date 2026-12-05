# What to protect first

There is more to do here than one person can finish in a week, so the order matters. This is the order I would use.

## 1. TLS on public services

Do this first. It is the easiest win and it closes the harvest window for traffic in flight. Browsers already offer the hybrid group by default. Your servers are the half that is usually missing. guides/website.md walks through it, and for most setups it is an OpenSSL upgrade and a config line.

## 2. Data that has to stay secret for years

Harvest now, decrypt later is not only about traffic. Anything stored encrypted today can be copied today and decrypted later, the same way. Backups, database dumps, archives, old message logs. If the data still matters in ten years, it belongs on this list.

For stored data, the fix is re-encryption with keys wrapped by ML-KEM, or rotation to new keys once your storage supports it. This is slower work than the TLS change because it touches real data, so start with an inventory: what do you store encrypted, where does it live, and how long must it stay secret? The inventory is the first step, not the re-encryption.

## 3. SSH and VPNs

SSH is mostly done for you. OpenSSH 9.9 added mlkem768x25519-sha256, and 10.0 made it the default key exchange. If your servers run OpenSSH 10 or later, your sessions already use it. Check with `ssh -V` and look at what the server negotiates. OpenSSH 10.1 goes further and warns you when a session picks a non-post-quantum key exchange.

VPNs are messier. WireGuard itself has no post-quantum key exchange in the protocol. What you can do today is add a pre-shared key per peer pair, with `wg genpsk`, which WireGuard's own documentation names as the layer for post-quantum resistance. Rosenpass adds real post-quantum key exchange on top of WireGuard, but it is still experimental. strongSwan 6 supports ML-KEM in IKEv2 through its `ml` plugin. Cloudflare WARP negotiates the hybrid group already. Tailscale added ML-KEM-768 to its peer connections in version 1.106.3. For anything else, read your vendor's release notes and do not take a marketing page's word for it.

## 4. Long-lived secrets

Some secrets outlive the session they were made for. Root CA keys, code-signing keys, encrypted backups, long-lived API tokens, database encryption keys. These are worth more to an attacker than a single TLS session, because they unlock years of data at once. Rotate them on a schedule, keep the rotation documented, and prefer short-lived credentials where you can. A token that expires in an hour is not worth recording.

Short-lived secrets matter less. A session cookie that dies in fifteen minutes is not what harvest now, decrypt later is after.

## 5. Signatures last

Certificates, code signing, and document signatures come last, not because they are unimportant, but because you cannot finish them alone. Every verifier in the chain has to accept the new signatures. Public CAs do not broadly issue ML-DSA certificates yet, and browsers are still working out how post-quantum authentication fits into the trust store. Plan for it, track it, and do not force it before the ecosystem is ready. The key exchange work in steps 1 to 4 does not depend on it.

## ML-KEM, ML-DSA, SLH-DSA: which one does what

ML-KEM is for key exchange and encryption. It is the one that replaces RSA key transport and elliptic-curve Diffie-Hellman. If you remember one algorithm from this repo, make it this one.

ML-DSA is for signatures. It is the default choice for authentication, code signing, and certificates once the ecosystem is ready. It is fast and its sizes are manageable: a ML-DSA-65 public key is 1,952 bytes and a signature is 3,309 bytes.

SLH-DSA is also for signatures, but its security rests on hash functions instead of lattices. Its signatures are much bigger, about 7,856 bytes for the smallest parameter set, and it is slower. Use it when you want a second, different assumption behind your signatures, not as the default. NIST kept it as a backup in case lattice-based schemes run into trouble.

## Hybrid or pure

A hybrid combines a classical algorithm with a post-quantum one. X25519MLKEM768 is X25519 plus ML-KEM-768. The session stays secret unless both parts break. Pure ML-KEM uses the post-quantum algorithm alone.

Use hybrid now. It keeps compatibility with clients and servers that do not know ML-KEM yet, and it protects you if the new algorithm turns out to have a flaw. Pure post-quantum makes sense when a policy or a customer demands it, and not before. NIST's transition report discusses hybrids in the same terms: they are the safe way to move while the new algorithms are still young.

## What not to do first

Do not re-encrypt everything at once. Do not buy a product that promises to make you "quantum-proof". Do not touch your symmetric cryptography: AES-256 is not affected by this transition, and neither is SHA-256 in the way people fear. The problem is public-key cryptography, and that is a smaller, more specific job than the marketing suggests.
