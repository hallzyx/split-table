# Confidentiality design

## Would the product break if the data were public?

Yes. If votes were public, nobody would give a teammate fewer points to their face. Everyone would hand out equal
points to avoid a fight, and the vote would measure politeness instead of work. If payouts were public, the ranking
would be visible to the team and to any stranger reading the chain.

Zero-knowledge proofs alone would not be enough: the contract has to **add up secrets from different people** and
pay from the result. Nobody, including the team, may hold the plain numbers. That is computation on encrypted data.

## What goes in, what comes out

```mermaid
flowchart LR
  subgraph open["Anyone can read"]
    R["Members and rule"]
    P["Prize amount"]
    W["Who has voted"]
  end
  subgraph covered["Encrypted on chain"]
    V["Points each one gave"]
    S["Total points received"]
    M["Payout per member"]
  end
  V -->|"added while encrypted"| S
  S --> M
  P --> M
  M -->|"signed request"| OWN["Only that member"]
  M -->|"convert to USDC"| PUB["Public from then on"]
```

## Who can see what

| Data | Anyone | The member | Teammates | App server in `/try` |
| --- | --- | --- | --- | --- |
| Members, rule, who agreed and voted | yes | yes | yes | yes |
| Prize that arrived | yes | yes | yes | yes |
| Points you gave | no | you typed them | no | no |
| Total points someone received | no | no | no | no |
| Amount paid to you | no | yes | no | no |
| Amount you converted to USDC | yes | yes | yes | yes |

In `/try` the server does hold the keys of the two example teammates, so it can read **their** data.

**In `/demo` the server holds all three example accounts and encrypts the votes itself, so it can see everything.**
It is a walkthrough, and the screen says that SplitTable controls the accounts.

## Design decisions

- **Invalid ballots do not revert.** A revert would tell an observer something about the hidden numbers.
- **Totals are never readable.** Only the contract may use the points received.
- **A cap per teammate** (1.5 times an even share) limits how much one person can swing the result.
- **Equal part by default**, so the vote only moves part of the prize.
- **No owner, no withdraw.** Money leaves only through `settle`, following the agreed rule.

## Limits

Read these before relying on it.

- **What a payout implies.** The prize and the rule are public, so a member who reads their own amount can work out
  how many points they received in total, though not who gave how many.
- **Small teams leak more.** With three members, one teammate revealing their own vote can expose another's. If
  every payout became public, the votes could be worked out.
- **Converting is public.** It reveals that amount. In a team of three, two conversions reveal the third by
  subtraction.
- **Two members split equally**, so their amounts are public in practice.
- **Metadata is public.** Addresses, timing and who voted are visible to everyone.
- **Not audited.** This is a hackathon build on a test network.

## Before a mainnet launch

- Independent audit of the contract.
- A way to replace a lost or compromised wallet, which does not exist today.
- A handling rule for the rounding remainder left in the contract (it is included in the next split).
- A persistent queue and limits, so the server can run more than one instance.
- Wallets owned by the real members only, with no app-held accounts.
- Checking the licensing and availability of Zama's protocol on the target chain.
