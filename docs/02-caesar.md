# Caesar cipher

Move every letter the same number of places along the alphabet.

## The idea

Julius Caesar is said to have used this for private letters, with a shift of 3. The secret, called the **key**, is how far you move.

## How it works

1. Pick a key from 1 to 25.
2. Move each letter forward that many places. After Z, start again at A.
3. To read it, move each letter back by the same key.

Example with key 3: `HELLO` becomes `KHOOR`.

## How it breaks

There are only 25 keys. Try them all and read the one that makes sense. This is called a **brute force** attack.

## Use it today?

No. It is only for learning and puzzles. ROT13, which hides spoilers online, is a Caesar cipher with key 13.
