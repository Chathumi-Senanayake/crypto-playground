# Block modes: ECB and CBC

A strong cipher used in the wrong way still leaks the picture.

## The idea

AES locks only 16 bytes at a time. A **mode** decides how to handle longer data.

## How it works

- **ECB** locks every block separately. Two equal blocks give two equal results.
- **CBC** mixes each block with the one before it, so equal blocks look different.
- **GCM** and **CTR** make a stream of random-looking bits and XOR it with the data. GCM also adds a tag, like HMAC.

## How it breaks

Lock a picture with ECB and you can still see its shape, because areas of the same colour stay the same. The key was never found, but the secret is out.

## Use it today?

Use GCM. Avoid ECB. CBC still exists in older systems, but it needs an extra check like HMAC.

## Question

Which old cipher has the same weakness as ECB?

<details><summary>Answer</summary>

The substitution cipher. The same input always gives the same output, so patterns stay visible.

</details>
