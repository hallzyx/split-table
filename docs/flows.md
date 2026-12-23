# Flows

From "we are three strangers in a hackathon" to "each of us has our share".

## The whole journey

```mermaid
flowchart LR
  A["Set the table<br/>pick 30, 50 or 70"] --> B["Everyone agrees"]
  B --> C["Share the address<br/>in the submission form"]
  C --> D["Each member votes<br/>in secret"]
  D --> E["Prize arrives"]
  E --> F["Table splits it"]
  F --> G["Each reads<br/>their own amount"]
  G --> H["Optional: convert<br/>to plain USDC"]
```

The rule is accepted **before** anyone knows if the team will win. That is the point: nobody can renegotiate it
once there is money on the table.

## 1. Set the table and agree

```mermaid
sequenceDiagram
  actor M as Members
  participant App
  participant T as SplitTeam
  M->>App: choose the equal share
  App->>T: deploy (members, share, deadline, token)
  App-->>M: table address
  loop each member
    M->>T: agree()
  end
  Note over T: Voting is blocked until all have agreed
```

The app sets the voting deadline 24 hours after the table is created.

## 2. Vote in secret

```mermaid
sequenceDiagram
  actor V as Voter
  participant SDK as Zama SDK
  participant T as SplitTeam
  participant Z as Zama network
  V->>SDK: points for each teammate, 60 in total
  SDK->>SDK: encrypt and build the input proof
  SDK->>T: vote(handles, proof)
  T->>Z: check the rules on encrypted values
  T->>Z: add to each teammate's encrypted total
  T-->>V: Voted
  Note over T: The last vote closes the voting
```

The contract checks "at most the cap each, and 60 in total" **without reading the numbers**. A ballot that breaks a
rule is silently counted as an even split. Rejecting it would reveal something about its content.

## 3. Prize and payout

```mermaid
sequenceDiagram
  actor O as Organizer
  participant U as USDC
  participant T as SplitTeam
  participant C as Confidential USDC
  actor M as Member
  O->>U: send prize to the table address
  M->>T: settle() (anyone may call it)
  T->>C: wrap the whole balance
  loop each member
    T->>T: equal part plus part by points, encrypted
    T->>C: confidentialTransfer(member, share)
  end
  M->>T: paidTo(member)
  M->>C: signed request to decrypt
  C-->>M: amount, visible to this member only
```

In the demo the app is the organizer: it mints $3,000 of test USDC to the table and calls `settle`.

## 4. Convert to plain USDC (optional)

A confidential balance can be turned back into ordinary USDC. It takes two transactions.

```mermaid
sequenceDiagram
  actor M as Member
  participant C as Confidential USDC
  participant Z as Zama network
  M->>C: unwrap(encrypted amount)
  C-->>M: UnwrapRequested(requestId)
  M->>Z: public decryption of that request
  Z-->>M: amount and signed proof
  M->>C: finalizeUnwrap(requestId, amount, proof)
  C-->>M: USDC in the wallet, amount now public
```

Anyone may send the second transaction. On a public network someone else sometimes does it first, and the app
treats that as success.

## Demo and do it yourself

| Step | `/demo` | `/try` |
| --- | --- | --- |
| Connect | not needed | visitor connects a wallet, the app funds its gas |
| Create | app | app, with the visitor in seat 1 |
| Agree | app signs for Mia, Leo, Ana, one by one | visitor signs, app signs for Leo and Ana |
| Vote | viewer picks points, server encrypts | browser encrypts the visitor's points, app votes for Leo and Ana with fixed points |
| Prize | app | app |
| Read amount | app signs for the chosen seat | visitor signs |
| Convert | app sends both transactions | visitor sends `unwrap`, app sends `finalizeUnwrap` |

The demo adds a scripted team chat, a step-by-step guide (driver.js) and a panel showing what an outsider can see.

"Cash out to my currency" is a **concept preview**: no provider exists, the rates are examples and nothing is sent.

## When voting is left open

After the deadline, any member can call `closeVoting()`. Missing votes count as an even split, so one silent
teammate cannot freeze the prize. The contract and its tests cover this. The web app has no button for it yet.
