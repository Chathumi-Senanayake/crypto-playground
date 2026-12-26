# One-time pad

The one cipher that is proven to be unbreakable, if you follow the rules.

## The idea

Use a random key as long as the message, and use it only once.

## How it works

1. Make a random key, one letter for each message letter.
2. Shift each message letter by its key letter, like Vigenère.
3. Destroy the key after one use.

Example: `HELLO` with key `XMCKL` becomes `EQNVZ`.

## Why it can't be broken

For `EQNVZ` there is a key that gives `HELLO`. There is another key that gives `LATER`. There is a key for every five-letter word. An attacker who tries every key sees every possible message and cannot tell which is real.

## How people break the rules

- The key was used twice.
- The key was not really random.
- The key was stolen on the way.

## Use it today?

Rarely. You must first share a secret key as long as everything you will ever say. If you can do that safely, you could often just share the message.

## Question

Why isn't Vigenère unbreakable too?

<details><summary>Answer</summary>

Its key is short, repeats, and is usually a real word. Each of those gives the attacker a pattern.

</details>
