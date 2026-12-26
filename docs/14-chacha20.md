# ChaCha20

A fast modern cipher that makes an endless stream of random-looking bytes.

## The idea

It copies the one-time pad. Instead of sharing a huge random key, you share a small key and grow it into a long **keystream**.

## How it works

1. Start with a 256-bit key, a counter and a **nonce**, a number used once.
2. Mix them with only three operations: add, rotate and XOR. Do 20 rounds.
3. This gives 64 bytes of keystream. Raise the counter for more.
4. XOR the keystream with the message.

## How it breaks

The cipher is strong, but reusing a nonce with the same key is a disaster. Both messages get the same keystream. XOR the two locked messages and the keystream disappears. If you know one message, you can read the other.

## Use it today?

Yes, together with Poly1305, which checks for changes. It is very fast on phones, and is used in HTTPS, SSH and WireGuard.

## Question

Which rule of the one-time pad does nonce reuse break?

<details><summary>Answer</summary>

Never use the same key stream twice.

</details>
