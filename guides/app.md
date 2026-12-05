# Post-quantum for apps

The rule for apps is the same as for websites: the TLS library does the work, not your code. Your job is to make sure the library your app ships with knows the hybrid group, and that you have not pinned an old list of curves somewhere.

## iOS and macOS

If your app uses URLSession or the Network framework, you get the hybrid group for free on current systems. iOS 26 and macOS Tahoe 26 include X25519MLKEM768 in every TLS 1.3 handshake from Apple's networking stack, and Safari has used it by default since version 26.

If your app bundles its own TLS library, usually OpenSSL or BoringSSL, the system version does not help you. Upgrade the bundled library to a version with ML-KEM support and check what it negotiates. The version number in your dependency list is the thing to look at, not the OS version.

## Android

Android apps get TLS from Conscrypt, which is built on BoringSSL. BoringSSL supports the hybrid group. Whether your app negotiates it depends on the Conscrypt version your app bundles or the system ships, so check it with a test connection instead of assuming. If you pin curves or set a custom SSLContext with a fixed group list, that list wins over the default, and the hybrid group will not be offered until you add it.

## Desktop apps

Electron apps use Chromium's network stack, so the hybrid group is on by default from the Chromium version that matches Chrome 131 and later. If you ship an old Electron, you ship an old Chromium, and the group is missing. Upgrade Electron.

On Windows, .NET and PowerShell use Schannel, the system TLS stack. Microsoft ships ML-KEM groups in Windows 11 24H2 and 25H2 and Windows Server 2025 after the 2026 updates, but they are switched off by default. You turn them on through the system crypto settings; Microsoft Learn has the steps. I have not tested this myself, so I am not pasting a command I cannot stand behind.

## Go, Rust, and Node

Go: `crypto/tls` offers X25519MLKEM768 by default from Go 1.24. Leave `CurvePreferences` unset. If your code sets it, add `tls.X25519MLKEM768` to the list.

Rust: rustls supports the hybrid group from 0.23.27. Check the version in Cargo.lock, not in a blog post.

Node.js: official builds from 24.5.0 and 22.20.0 bundle OpenSSL 3.5 and offer the hybrid group by default. `node -p process.versions.openssl` tells you what your build links. If you set the `ecdhCurve` option by hand, include `X25519MLKEM768` in it.

Python: the `ssl` module uses whatever OpenSSL the interpreter links. `python3 -c "import ssl; print(ssl.OPENSSL_VERSION)"` tells you the version. If it says 3.5 or later, the hybrid group is available. If your code sets a curve list, update it.

## Key exchange is not signatures

This is the part people mix up. ML-KEM replaces the key exchange, the step where two sides agree on session keys. That is the part you can change now, and it is the part harvest now, decrypt later attacks target.

ML-DSA and SLH-DSA replace signatures: certificates, code signing, and authentication. That side moves slower, because every verifier in the chain has to accept the new signatures, not just your server. A few things to know:

- SSH has no post-quantum signatures yet. OpenSSH 10.0 made mlkem768x25519-sha256 the default key exchange, but host and user keys are still classical. That is fine. The key exchange is the part an attacker can record today.
- Code signing with ML-DSA is not something you can switch on in most toolchains yet. Check your vendor's release notes before you promise a date for it.
- Certificates: see the note at the end of guides/website.md. Your RSA or ECDSA certificate stays for now.

## What actually breaks

Bigger handshakes. The hybrid key share is about 1,200 bytes where X25519 is 32. On a fast network nobody notices. On a lossy mobile connection or a network with a small MTU, the extra packets can cause retries. If your app opens many short TLS connections, the cost adds up in bytes, not in seconds.

Hard-coded sizes. If any code in your app assumes a key exchange message is a fixed size, or allocates a fixed buffer for it, the larger ML-KEM messages can break it. Search for hard-coded sizes around your TLS and key handling code before you roll out.

Old servers. Your app will offer the hybrid group to every server it talks to. A server that does not know the group falls back to a classical one and the connection still works. That fallback is the point of a hybrid: nothing breaks, and the connections that can be protected are protected.
