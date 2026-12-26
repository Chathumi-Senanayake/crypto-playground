# XOR

Compare two bits. Same gives 0, different gives 1. Almost all modern encryption uses this.

## The idea

Computers store letters as bits. XOR mixes message bits with key bits, and doing it a second time undoes it.

## How it works

| Message bit | Key bit | Result |
|---|---|---|
| 0 | 0 | 0 |
| 0 | 1 | 1 |
| 1 | 0 | 1 |
| 1 | 1 | 0 |

Example: `H` is `01001000` and `K` is `01001011`. XOR gives `00000011`. XOR that with `K` again and you get `H` back.

## How it breaks

If the key is one byte, there are only 256 keys. A computer tries them all at once. If the key is short and repeats, it breaks like Vigenère.

## Use it today?

Not with a short key. But AES and ChaCha20 both use XOR inside. The hard part is making a key stream nobody can guess.

## Question

What do you get when you XOR something with itself?

<details><summary>Answer</summary>

All zeros. Every bit matches.

</details>
