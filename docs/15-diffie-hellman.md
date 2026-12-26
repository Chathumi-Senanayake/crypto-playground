# Diffie-Hellman key exchange

Two strangers agree on a secret while everyone is listening.

## The idea

Symmetric ciphers need a shared key. How do you share it over the open internet? In 1976 Diffie and Hellman showed that you don't have to send it at all.

## How it works

1. Everyone knows a prime `p` and a number `g`.
2. Alice picks a secret `a` and sends `A = g^a mod p`.
3. Bob picks a secret `b` and sends `B = g^b mod p`.
4. Alice works out `B^a mod p`. Bob works out `A^b mod p`. Both get the same number.

`mod` means the remainder after dividing.

Example with p = 23 and g = 5: a = 6 gives A = 8, b = 15 gives B = 19. Both get the secret 2.

## How it breaks

With small numbers, just try every `a`. Real systems use numbers with 600 digits or more, and then nobody knows a fast way on a normal computer.

It also doesn't say **who** you are talking to. An attacker in the middle could swap keys with both sides. Signatures fix this.

## Use it today?

Yes, mostly the elliptic curve version, called X25519.

## Question

Which numbers can the listener see?

<details><summary>Answer</summary>

p, g, A and B. Not a, b or the shared secret.

</details>
