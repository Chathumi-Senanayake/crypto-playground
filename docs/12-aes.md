# AES

The most used cipher in the world. It locks your phone, your Wi-Fi and most websites.

## The idea

One secret key locks and unlocks the data. This is called **symmetric** encryption.

## How it works

AES takes 16 bytes at a time and repeats a few steps 10, 12 or 14 times:

1. **Replace** each byte using a table.
2. **Move** the rows.
3. **Mix** the columns.
4. **XOR** with a part of the key.

These are the ideas from the old ciphers, done together many times.

## How it breaks

Nobody knows a practical way to break AES itself. A 128-bit key has about 340 billion billion billion billion possible values. Attackers go around it: weak passwords, stolen keys, or bad use of the cipher.

## Use it today?

Yes, in **GCM** mode, which also notices if someone changes the data. Never use the same key and nonce (the one-time number) for two messages.

## Question

If AES is so strong, how do locked files still get opened?

<details><summary>Answer</summary>

People guess the password. The key is only as strong as the password it was made from.

</details>
