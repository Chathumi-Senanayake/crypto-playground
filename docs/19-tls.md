# TLS: everything together

The padlock in your browser uses almost every idea on this list.

## The idea

No single method does everything. TLS joins them so you can talk privately to a website you have never met.

## How it works

1. **Hello.** Your browser and the site swap key exchange values. (*Elliptic curves, Diffie-Hellman*)
2. **Shared secret.** Both sides work out the same secret without sending it.
3. **Certificate.** The site shows a document that links its name to its public key, signed by a company your browser trusts. (*Digital signatures*)
4. **Proof.** The site signs the conversation so far, to show it owns that key. (*Hashing, signatures*)
5. **Check.** Both sides confirm nobody changed the hello messages. (*HMAC*)
6. **Talk.** All data is locked with a fast cipher. (*AES-GCM or ChaCha20*)

This is TLS 1.3, slightly simplified.

## How it breaks

Usually around the edges: old versions, stolen keys, or people clicking past warnings.

## Use it today?

Yes, always. Use TLS 1.3, or 1.2 if you must.

## Question

Does the padlock mean the website is honest?

<details><summary>Answer</summary>

No. It means your connection is private and the name is right. A fake shop can have a padlock too.

</details>
