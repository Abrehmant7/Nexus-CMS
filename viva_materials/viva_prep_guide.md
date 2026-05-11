# Viva Cheat Sheet: Security & Concurrency

This document provides the exact explanations and commands you need to defend your Advanced Database concepts during your Viva!

---

## 1. Concurrency Control & Locking

### The Theory
In a high-traffic CMS, what happens if two admins try to process the same Creator Payout at the exact same millisecond? Without concurrency control, one admin's update will overwrite the other's, leading to inconsistent financial data (a classic "Lost Update" anomaly). 

MongoDB inherently uses **WiredTiger Document-Level Locking**, which prevents physical data corruption. However, to prevent *logical* lost updates, we implemented **Optimistic Concurrency Control (OCC)**.

### How We Implemented It
We enabled `optimisticConcurrency: true` in the `CreatorPayout` model (`src/models/CreatorPayout.js`).
Mongoose uses the hidden `__v` (Version Key) field. When a document is fetched, it has a version number. When we save it, Mongoose checks if the database version still matches our fetched version. If another admin updated it in the meantime, the version in the database will have incremented, and our save will be safely rejected with a `VersionError`.

### How to Demonstrate in Viva
I have created a test script that artificially simulates a race condition between two admins. 

**Run this command in your terminal:**
```bash
node viva_materials/test_concurrency.js
```

**What the examiner will see:**
The script fetches the same payout twice, modifies both in memory, and tries to save them concurrently. The terminal will explicitly log `[SUCCESS] VersionError caught! Concurrency Control worked!`, proving the database correctly blocked the concurrent overwrite.

---

## 2. Preventing NoSQL Injection

### The Theory
Unlike SQL databases which are vulnerable to string-manipulation (like `' OR 1=1 --`), MongoDB NoSQL databases are vulnerable to **Operator Injection**. 
If a backend accepts raw JSON objects from a user, an attacker can send a query operator instead of a string.
For example, instead of logging in with `{"email": "admin@example.com"}`, they send `{"email": {"$gt": ""}}`. Since every email is "greater than an empty string", the database would return the first user it finds (usually the Admin), bypassing the login entirely!

### How We Implemented It
We prevented this using **Strict Type Casting**. Because we are using Astro SSR Forms, we process inputs via `FormData`. In our login and registration logic, we strictly force the data to be evaluated as literal strings using Javascript's `.toString()` method:
```javascript
const email = data.get('email')?.toString(); 
```
If an attacker somehow managed to inject an object, `.toString()` converts it into the literal text `"[object Object]"`. The database then safely searches for an email address that is exactly `"[object Object]"`, finds nothing, and rejects the login. Furthermore, Mongoose strictly enforces Schema Types (e.g., `type: String`), automatically blocking injected objects at the ORM layer.

### How to Demonstrate in Viva
I have created a test script that proves an injected `$ne` (Not Equal) operator fails.

**Run this command in your terminal:**
```bash
node viva_materials/test_nosql_injection.js
```

**What the examiner will see:**
The script simulates a hacker trying to bypass login using `{"$ne": null}`. It will print out how our `.toString()` sanitizer neutralizes the attack and safely fails the login attempt.

---

## 3. Database-Driven Payment System (Transactions)

### The Theory
A robust content platform needs a way to monetize. Instead of relying on a black-box external API (like Stripe) which hides the database complexity, we built a **Mock Payment Ledger** directly inside MongoDB. This demonstrates mastery over relational data modeling inside a NoSQL environment.

### How We Implemented It
1. **Wallet System**: Every user is given a `wallet_balance_usd` in their `User` document.
2. **Payment Ledger**: We created a `PaymentTransaction` collection. This acts as an immutable ledger, tracking exactly *who* paid *whom*, for *which post*, and *how much*.
3. **Atomic Processing**: When a user clicks "Tip $5", the backend executes three critical operations:
   - Verifies the user has sufficient funds (Balance > $5).
   - Deducts $5 from the Sender's wallet.
   - Adds $5 to the Receiver's `total_earnings_usd`.
   - Creates an immutable record in the `PaymentTransaction` ledger.

### How to Demonstrate in Viva
1. Register two accounts: "Viewer" and "Creator".
2. Have the Creator create a Blog and a Post.
3. Log in as the Viewer and open the Post. You will see a beautiful **"Support the Creator"** widget at the bottom, showing your starting wallet balance of $100.
4. Click **Tip $5**.
5. The UI will instantly update to show a success message, and your wallet balance will decrease to $95.
6. Open MongoDB Compass (or Mongo Shell) and show the examiner the `PaymentTransaction` collection, proving that the ledger strictly recorded the financial transfer between the two ObjectIDs.
