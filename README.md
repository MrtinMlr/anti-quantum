# anti-quantum

A plain guide to making a website, app, or product resistant to quantum attacks. Plus a demo checker that shows what a check looks like.

I started this because the advice out there splits into two useless piles. One pile is vendor marketing that says "quantum-proof" about everything. The other is academic papers that assume you already know the math. This repo sits in the middle. It tells you what to change, in what order, with real commands and real version numbers.

## Who this is for

Developers who run a website or ship an app and want to know what "post-quantum" means for their work. You do not need a cryptography background. You need to know your way around a server config and a package manager.

## What is inside

- guides/what-to-protect-first.md - the order to do things in, and why
- guides/website.md - TLS with ML-KEM for a website: nginx, Apache, Caddy, Cloudflare
- guides/app.md - mobile and desktop apps: which libraries to upgrade
- guides/standards.md - the actual standards and who supports them today
- guides/checklist.md - the short version, one page
- docs/ - a demo post-quantum checker for GitHub Pages

## What this is not

This is not a product. There is no box you install that makes a site "anti-quantum". Making a site post-quantum is mostly config and library upgrades, and this repo walks through them.

This is not a security audit either. It does not check your code, your passwords, or your backups. It covers one thing: public-key cryptography that a quantum computer could break, and what replaces it.

The demo checker is a demo. A static page cannot read another site's TLS key exchange, so the page simulates the result. It says so on the page, in plain text. A real check needs a server. The page explains how to do a real check.

## The short version

No quantum computer today can break RSA or elliptic-curve cryptography. That is not the problem. The problem is that someone can record your encrypted traffic now and decrypt it later, once such a computer exists. This is called harvest now, decrypt later, and it is the whole reason to move now rather than later.

NIST published the replacement standards in August 2024: ML-KEM for key exchange, ML-DSA and SLH-DSA for signatures. Browsers already use the hybrid key exchange X25519MLKEM768 by default. Chrome since 131, Firefox since 132, Safari since 26. Most servers still do not offer it. Closing that gap is usually an OpenSSL upgrade and a config line.

Start with guides/what-to-protect-first.md.

## Corrections

If a command here is wrong on your setup, or a version number moved on, open an issue or a pull request. Say which version you ran and what happened. That is more useful than a vague report.
