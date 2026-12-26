# Hashing (SHA-256)

Turn any data into a short fingerprint. You cannot turn it back.

## The idea

A hash has no key and no way to decrypt. The same input always gives the same fingerprint, and a tiny change gives a completely different one.

## How it works

1. The data is cut into blocks.
2. Each block is mixed into the result many times.
3. You always get 256 bits, for one letter or for a whole film.

Example: `hello` gives a hash starting `2cf24dba`. `hallo` gives one starting `d3751d33`.

## How it breaks

You can't go backwards, but you can guess. If the input is a short word, an attacker hashes many words until one matches.

Older hashes, MD5 and SHA-1, are broken in another way: people can make two different files with the same hash.

## Use it today?

Yes, SHA-256 is trusted. It checks downloads, names Git objects in newer repositories, and is part of digital signatures. For passwords, plain SHA-256 is **not** enough. See the next page.

## Question

Is hashing a kind of encryption?

<details><summary>Answer</summary>

No. Encryption can be undone with the key. A hash can't be undone by anyone.

</details>
