# Rail fence cipher

Keep the letters the same, but change their order.

## The idea

The ciphers before this one *replace* letters. This one *moves* them. Moving is called **transposition**, and replacing is called **substitution**.

## How it works

1. Pick a number of rails (rows).
2. Write the message in a zigzag, down and up across the rails.
3. Read the rails one by one, left to right.

Example with 3 rails: `WEAREDISCOVERED` becomes `WECRERDSOEEAIVD`.

## How it breaks

There are only a few useful rail counts, so try them all. There is also a clue: the letter counts look like normal English, so you know the letters were only moved.

## Use it today?

Not alone. But modern ciphers like AES do both jobs, replacing and moving, many times over.

## Question

You count the letters in a secret message and E is still the most common. What kind of cipher is it probably?

<details><summary>Answer</summary>

A transposition cipher. The letters were moved, not replaced.

</details>
