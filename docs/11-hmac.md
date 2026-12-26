# HMAC

A hash with a secret key. It proves a message was not changed.

## The idea

Anyone can hash a message. If an attacker changes the message, they can make a new hash too. HMAC mixes in a secret key, so only people with the key can make the right tag.

## How it works

1. Two people share a secret key.
2. The sender makes a **tag** from the message and the key.
3. The receiver makes the tag again and compares.
4. If the tags match, the message is unchanged and came from someone with the key.

## How it breaks

HMAC with SHA-256 is strong. Problems come from weak keys, leaked keys, or code that forgets to check the tag.

## Use it today?

Yes. Web APIs, payment messages and login tokens use it all the time.

## Question

Does HMAC hide the message?

<details><summary>Answer</summary>

No. Anyone can still read it. HMAC only shows whether it was changed.

</details>
