# Elliptic curves

The same job as Diffie-Hellman, with much smaller keys.

## The idea

Take points on a special curve. There is a rule for adding two points that gives a third point on the curve. Adding is easy. Undoing it is very hard.

## How it works

1. Everyone agrees on a curve and a starting point `G`.
2. Your private key is a number `k`.
3. Your public key is the point `k × G`, which means G added to itself `k` times.

Example on the tiny curve `y² = x³ + 2x + 2 mod 17` with G = (5, 1): 2G = (6, 3) and 3G = (10, 6).

The points jump around with no clear order. That is why finding `k` from the point is hard.

## How it breaks

Our tiny curve has only 19 results, so you can try them all. A real curve has around 2^256. A large enough quantum computer could break it.

## Use it today?

Yes. A 256-bit curve key is about as strong as a 3072-bit RSA key. Phones, chat apps and websites use X25519 and P-256.

## Question

Why are smaller keys useful?

<details><summary>Answer</summary>

Less data to send and less work to do. That matters on phones and small devices.

</details>
