# Post-quantum cryptography

New locks for a time when quantum computers are powerful.

## The idea

A large quantum computer could break RSA, Diffie-Hellman and elliptic curves. None that big is known to exist yet. But someone can save locked data today and open it later, so the change has started.

## How it works

Many new methods hide a secret with small mistakes. This is called **learning with errors**.

1. Pick a secret list of numbers.
2. Publish many equations about it, but make each answer slightly wrong.
3. Without the mistakes, solving it is school maths. With them, and with big lists, nobody knows a fast way, even on a quantum computer.

The demo locks one bit, 0 or 1. Its numbers are tiny and are not safe.

## What stays safe?

AES-256 and SHA-256 are still thought to be strong enough. The two-key methods are the ones that need replacing.

## Use it today?

Yes, it has begun. In 2024 NIST published **ML-KEM** for sharing keys, and **ML-DSA** and **SLH-DSA** for signatures. Browsers already use ML-KEM together with X25519.

## Question

Why use the old and new methods together?

<details><summary>Answer</summary>

The new ones have been tested for less time. If one of the two breaks, the other still protects you.

</details>
