# Crypto Playground

Learn 20 cryptography methods in simple English, and try each one in your browser.

**Open it here: https://chathumi-senanayake.github.io/crypto-playground/**

Each method has a short document: the idea, how it works, how it breaks, and whether people still use it. Each one also has a small demo, and some let you break the cipher yourself.

## Methods

Start at the top if you are new. Later pages use ideas from earlier ones.

<!-- list -->

### Before you start

| Method | In one line |
|---|---|
| [Base64](docs/01-base64.md) | Base64 is not encryption. It is a way to write any data using only plain letters, numbers and a few symbols. |

### Old ciphers and first ideas

| Method | In one line |
|---|---|
| [Caesar cipher](docs/02-caesar.md) | Move every letter the same number of places along the alphabet. |
| [Atbash cipher](docs/03-atbash.md) | Flip the alphabet. A becomes Z, B becomes Y, and so on. |
| [Substitution cipher](docs/04-substitution.md) | Mix up the whole alphabet, then swap each letter for its partner. |
| [Vigenère cipher](docs/05-vigenere.md) | Many Caesar ciphers, taking turns. A word decides the shifts. |
| [Rail fence cipher](docs/06-rail-fence.md) | Keep the letters the same, but change their order. |
| [XOR](docs/07-xor.md) | Compare two bits. Same gives 0, different gives 1. Almost all modern encryption uses this. |
| [One-time pad](docs/08-one-time-pad.md) | The one cipher that is proven to be unbreakable, if you follow the rules. |

### Fingerprints and checks

| Method | In one line |
|---|---|
| [Hashing (SHA-256)](docs/09-hashing.md) | Turn any data into a short fingerprint. You cannot turn it back. |
| [Password hashing and salt](docs/10-password-hashing.md) | How a website can check your password without storing it. |
| [HMAC](docs/11-hmac.md) | A hash with a secret key. It proves a message was not changed. |

### One shared key

| Method | In one line |
|---|---|
| [AES](docs/12-aes.md) | The most used cipher in the world. It locks your phone, your Wi-Fi and most websites. |
| [Block modes: ECB and CBC](docs/13-block-modes.md) | A strong cipher used in the wrong way still leaks the picture. |
| [ChaCha20](docs/14-chacha20.md) | A fast modern cipher that makes an endless stream of random-looking bytes. |

### Two keys

| Method | In one line |
|---|---|
| [Diffie-Hellman key exchange](docs/15-diffie-hellman.md) | Two strangers agree on a secret while everyone is listening. |
| [RSA](docs/16-rsa.md) | Two keys. One is public and locks. The other is private and unlocks. |
| [Elliptic curves](docs/17-elliptic-curves.md) | The same job as Diffie-Hellman, with much smaller keys. |
| [Digital signatures](docs/18-digital-signatures.md) | Prove who wrote something, and that nobody changed it. |

### All together, and next

| Method | In one line |
|---|---|
| [TLS: everything together](docs/19-tls.md) | The padlock in your browser uses almost every idea on this list. |
| [Post-quantum cryptography](docs/20-post-quantum.md) | New locks for a time when quantum computers are powerful. |

<!-- /list -->

## Run it

Download the project and open `index.html` in Chrome. There is nothing to install. What you type stays on your computer.

If a demo says it needs a secure page, start a small local server and open <http://localhost:8000>:

```bash
python3 -m http.server 8000
```

## Change it

The documents are in `docs/` and the code is in `src/`. After a change, build the page and run the tests (needs Node.js 20 or newer):

```bash
node build.mjs
node --test
```

## For learning only

The small numbers and hand-written ciphers here are not safe for real secrets. In a real project, use a well-known library.
