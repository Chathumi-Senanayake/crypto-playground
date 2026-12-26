# Digital signatures

Prove who wrote something, and that nobody changed it.

## The idea

RSA and curves have two keys. For signatures, we use them the other way around. The **private** key signs, and the **public** key checks.

## How it works

1. Hash the message.
2. Use the private key on the hash. The result is the signature.
3. Anyone with the public key can check it.
4. Change one letter of the message and the check fails.

## Signature or HMAC?

With HMAC, both people have the same key, so either could have made the tag. With a signature, only one person has the private key. That gives stronger proof.

## How it breaks

Stolen private keys, or trusting the wrong public key. For ECDSA, using the same random number twice reveals the private key. This really happened with the PlayStation 3.

## Use it today?

Yes. App updates, signed Git commits, websites and passkeys all use signatures. Ed25519 and ECDSA are common.

## Question

Does a signature hide the message?

<details><summary>Answer</summary>

No. It only proves who signed it and that it was not changed.

</details>
