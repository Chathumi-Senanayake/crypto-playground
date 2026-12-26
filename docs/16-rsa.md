# RSA

Two keys. One is public and locks. The other is private and unlocks.

## The idea

It works like an open padlock you give to everyone. Anyone can snap it shut, but only you have the key. This is **asymmetric** encryption.

## How it works

1. Pick two secret primes `p` and `q`. Multiply them: `n = p × q`.
2. Work out `φ = (p − 1) × (q − 1)`.
3. Pick `e`. The public key is `(n, e)`.
4. Find `d` so that `e × d` leaves 1 when divided by `φ`. This is the private key.
5. Lock: `c = m^e mod n`. Unlock: `m = c^d mod n`.

Example: p = 61, q = 53, so n = 3233. With e = 17, d = 2753. The number 65 becomes 2790.

## How it breaks

If you can split `n` back into `p` and `q`, you can find `d`. That is easy for 3233. For a real `n` with 617 digits, nobody can do it with today's computers. A large enough quantum computer could.

## Use it today?

Yes, with 2048 bits or more and with safe padding (OAEP or PSS). The demo is "textbook RSA", which is only for learning.

## Question

Why don't we use RSA to lock a whole film?

<details><summary>Answer</summary>

It is slow and can only lock small pieces. We lock the film with AES, then lock the small AES key with RSA.

</details>
