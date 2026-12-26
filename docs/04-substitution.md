# Substitution cipher

Mix up the whole alphabet, then swap each letter for its partner.

## The idea

Caesar only slides the alphabet. Here the new alphabet can be in any order, so there are far more keys to try.

## How it works

1. Pick a key word, for example `ZEBRA`.
2. Write it first, then the unused letters in order: `ZEBRACDFGHIJKLMNOPQSTUVWXY`.
3. A becomes the first letter, B the second, and so on.

Example with key word `ZEBRA`: `HELLO` becomes `FAJJM`.

## How it breaks

There are about 400,000,000,000,000,000,000,000,000 possible alphabets, so trying them all is hopeless. But you don't need to.

In English, E is the most common letter, then T, then A. Count the letters in the secret message. The most common one is probably E. This is called **frequency analysis**.

## Use it today?

No. It shows that a huge number of keys is not enough. The output must not show patterns either.

## Question

In `FAJJM`, which two letters give the attacker a clue?

<details><summary>Answer</summary>

`JJ`. A double letter stays a double letter, and in English that is often LL, EE, SS or OO.

</details>
