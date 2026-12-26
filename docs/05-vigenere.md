# Vigenère cipher

Many Caesar ciphers, taking turns. A word decides the shifts.

## The idea

If E always turns into the same letter, counting letters breaks the cipher. Vigenère makes E turn into different letters in different places.

## How it works

1. Pick a key word, for example `LEMON`.
2. Write it again and again under the message.
3. Each key letter is a shift: A = 0, B = 1, C = 2 and so on.
4. Move each message letter by the shift under it.

Example with key `LEMON`: `ATTACKATDAWN` becomes `LXFOPVEFRNHR`.

## How it breaks

The key repeats. If it has 5 letters, then every 5th letter used the same shift. Work out the key length, split the message into 5 piles, and each pile is just a Caesar cipher.

People thought this cipher could not be broken for about 300 years.

## Use it today?

No. The lesson is that **repeating a key is dangerous**.

## Question

What happens if the key is one letter long?

<details><summary>Answer</summary>

It becomes a plain Caesar cipher.

</details>
