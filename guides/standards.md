# The standards

This page is the reference. Everything here comes from the documents listed at the bottom.

## The three NIST standards

NIST ran a public competition for post-quantum algorithms from 2016. It published the first three finished standards on August 13, 2024, and they took effect on August 14, 2024.

| Standard | Algorithm | Job | Comes from |
| --- | --- | --- | --- |
| FIPS 203 | ML-KEM | Key encapsulation | CRYSTALS-Kyber |
| FIPS 204 | ML-DSA | Digital signatures | CRYSTALS-Dilithium |
| FIPS 205 | SLH-DSA | Digital signatures | SPHINCS+ |

ML-KEM is the one most systems adopt first, because key exchange is what harvest now, decrypt later targets. ML-DSA is the default signature scheme. SLH-DSA is the conservative backup: its security rests on hash functions, not lattices, so it survives even if lattice-based schemes fail.

### Parameter sets and sizes

Each standard defines a few parameter sets. Bigger sets cost more bytes and more time. NIST recommends ML-KEM-768 as the default.

| Algorithm | Parameter set | Security category | Public key | Signature or ciphertext |
| --- | --- | --- | --- | --- |
| ML-KEM | ML-KEM-512 | 1 | 800 bytes | 768 bytes |
| ML-KEM | ML-KEM-768 | 3 | 1,184 bytes | 1,088 bytes |
| ML-KEM | ML-KEM-1024 | 5 | 1,568 bytes | 1,568 bytes |
| ML-DSA | ML-DSA-44 | 2 | 1,312 bytes | 2,420 bytes |
| ML-DSA | ML-DSA-65 | 3 | 1,952 bytes | 3,309 bytes |
| ML-DSA | ML-DSA-87 | 5 | 2,592 bytes | 4,627 bytes |
| SLH-DSA | SLH-DSA-128s | 1 | 32 bytes | 7,856 bytes |

SLH-DSA has twelve parameter sets in total. The one in the table is the smallest. The rest trade signature size against signing speed.

## What is still coming

A fourth signature standard based on FALCON, expected as FIPS 206 (FN-DSA), is still in development. NIST also selected HQC, a code-based key encapsulation mechanism, as a fifth algorithm in March 2025. Its standard is expected around 2027. Neither changes what you should do today.

## The TLS standard: RFC 10024

The IETF published RFC 10024 in August 2026. It defines three hybrid key agreement groups for TLS 1.3, each pairing ML-KEM with a classical elliptic-curve exchange:

| Group | Code point | Status |
| --- | --- | --- |
| X25519MLKEM768 | 0x11EC (4588) | Recommended |
| SecP256r1MLKEM768 | 4587 | Defined |
| SecP384r1MLKEM1024 | 4589 | Defined |

X25519MLKEM768 is the one browsers and CDNs negotiate by default. The RFC also retires the pre-standard draft group X25519Kyber768Draft00. If you still see that group name in a config somewhere, it is time to remove it.

## The timeline: NIST IR 8547

NIST published the final version of IR 8547, Transition to Post-Quantum Cryptography Standards, on October 27, 2026. It puts dates on the migration:

- After 2030, quantum-vulnerable public-key algorithms are deprecated under NIST standards. That includes RSA and elliptic-curve cryptography at every approved strength, not just the small keys.
- After 2035, they are disallowed.
- Federal high-value systems have earlier deadlines under Executive Order 14412: post-quantum key establishment by December 31, 2030, and post-quantum signatures by December 31, 2031.

These dates are written for federal agencies, but vendors that sell to them will feel them first, and the dates will reach everyone else through procurement and compliance requirements. Treat 2030 as the planning date, not 2035. NIST itself notes that earlier cryptographic transitions took 10 to 20 years.

## Who supports what today

This table is a snapshot from December 2026. Versions move, so check your own.

| Software | Hybrid key exchange | Since |
| --- | --- | --- |
| Chrome, Edge | X25519MLKEM768 by default | 131 (November 2024) |
| Firefox | X25519MLKEM768 by default | 132 desktop (October 2024), 145 Android |
| Safari | X25519MLKEM768 by default | 26 (September 2025) |
| OpenSSL | X25519MLKEM768 by default | 3.5.0 (April 2025) |
| Go | X25519MLKEM768 by default | 1.24 |
| Node.js | X25519MLKEM768 by default | 24.5.0 and 22.20.0 |
| rustls | X25519MLKEM768 | 0.23.27 |
| Caddy | X25519MLKEM768 by default | 2.10.0 |
| Traefik | X25519MLKEM768 by default | 3.4.2 and 2.11.26 |
| OpenJDK | X25519MLKEM768 by default | 27 |
| Cloudflare edge | X25519MLKEM768 | October 2022 |
| OpenSSH | mlkem768x25519-sha256 by default | 10.0 (April 2025) |

Cloudflare's own numbers say about 70 percent of browser traffic reaching its network already negotiates the hybrid group, while only about 15 percent of the origins it connects to do. The client side moved first. The server side is where the work is.

## Sources

- NIST, Federal Register notice for FIPS 203, 204, and 205, August 14, 2024: https://www.govinfo.gov/content/pkg/FR-2024-08-14/html/2024-17956.htm
- NIST IR 8547, Transition to Post-Quantum Cryptography Standards, October 2026: https://nvlpubs.nist.gov/nistpubs/ir/2026/NIST.IR.8547.pdf
- RFC 10024, Post-quantum hybrid ECDHE-MLKEM key agreement for TLS 1.3, August 2026: https://www.rfc-editor.org/rfc/rfc10024.html
- OpenSSL 3.5.0 release notes, April 8, 2025: https://github.com/openssl/openssl/releases/tag/openssl-3.5.0
- Cloudflare, PQC in Cloudflare products: https://developers.cloudflare.com/ssl/post-quantum-cryptography/pqc-cloudflare-products/
- Cloudflare, Post-quantum between Cloudflare and origin servers: https://developers.cloudflare.com/ssl/post-quantum-cryptography/pqc-to-origin/
- OpenSSH, Post-Quantum Cryptography: https://www.openssh.org/pq.html
