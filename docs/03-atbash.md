# Atbash cipher

Flip the alphabet. A becomes Z, B becomes Y, and so on.

## The idea

Atbash is very old. It was first used with the Hebrew alphabet, and its name comes from the Hebrew letters it swaps.

## How it works

1. Write the alphabet forwards.
2. Write it backwards underneath.
3. Swap each letter for the one below it.

Example: `HELLO` becomes `SVOOL`. Do it again and you get `HELLO` back.

## How it breaks

There is no key. Anyone who knows the method can read the message at once.

## Use it today?

No. But it teaches an important rule: **a good cipher must stay safe even when everyone knows how it works.** Only the key should be secret. This is called Kerckhoffs's principle.

## Question

What is the key in Atbash?

<details><summary>Answer</summary>

There isn't one. The method itself is the only secret, and that is why it is weak.

</details>
