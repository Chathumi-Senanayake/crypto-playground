# Password hashing and salt

How a website can check your password without storing it.

## The idea

A good site never saves your password. It saves a hash, and it makes that hash slow and different for every person.

## How it works

1. Make a random value called a **salt** for each user.
2. Hash the password and salt together.
3. Repeat it many thousands of times, so each guess is slow.
4. Save the salt and the result. The salt does not need to be secret.

When you log in, the site does the same steps and compares.

## How it breaks

Without a salt, two people with the same password have the same hash, and attackers can use ready-made lists. With a salt, each person must be attacked separately. A weak password like `123456` is still guessed quickly.

## Use it today?

Yes. Choose **Argon2id** for new systems. scrypt, bcrypt and PBKDF2 are also used. The demo uses PBKDF2 because browsers have it built in.

## Question

Why do we want a password hash to be slow?

<details><summary>Answer</summary>

You wait a moment once, when you log in. An attacker has to wait for every one of millions of guesses.

</details>
