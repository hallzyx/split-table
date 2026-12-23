# The `SplitTeam` contract

Source: [`contracts/contracts/SplitTeam.sol`](../contracts/contracts/SplitTeam.sol). One deployment per team.

## Life of a table

```mermaid
stateDiagram-v2
  [*] --> Agreeing: deploy
  Agreeing --> Voting: all members agreed
  Voting --> Closed: last vote, or closeVoting after the deadline
  Closed --> Closed: settle (each time a prize arrives)
  [*] --> Closed: two members, nothing to vote
```

## Constructor

`constructor(teamName, members, equalShare, deadline, wrapper)`

| Rule | Value |
| --- | --- |
| Members | 2 to 6, unique, not the zero address |
| Equal share | 30, 50 or 70 (percent) |
| Deadline | in the future |
| Points per voter | 60 |

## Functions

| Function | Who | What it does |
| --- | --- | --- |
| `agree()` | member, once | accepts the rule |
| `vote(points, proof)` | member, once | one encrypted number per teammate, in member order, skipping yourself |
| `closeVoting()` | member, after the deadline | counts missing votes as even |
| `settle()` | anyone | wraps the prize and pays everyone |
| `paidTo(member)` | anyone | returns the encrypted handle, which only that member can decrypt |
| `members()`, `cap()`, `equalPercent()`, `agreed()`, `voted()`, `votingClosed()`, `totalPaid()` | anyone | public state |

Events: `Agreed`, `Voted`, `VotingClosed`, `Settled`.

Errors: `NotAMember`, `NotReady`, `AlreadyDone`, `BadInput`.

## The math

With `n` members, a prize of `P` and an equal share of `E` percent:

```
base      = P × E / 100 / n          paid to everyone
votePool  = P − base × n             split by points
share(i)  = base + points(i) × votePool / (60 × n)
```

`points(i)` is the encrypted sum of what member `i` received. All divisions round down.

### Worked example

Three members, $3,000, 50% equal. Base is $500 each and the vote pool is $1,500.

| Member | Points received (of 180) | Base | By vote | Total |
| --- | --- | --- | --- | --- |
| A | 70 | $500 | $583.33 | $1,083.33 |
| B | 65 | $500 | $541.67 | $1,041.67 |
| C | 45 | $500 | $375.00 | $875.00 |

### Cap

The most one voter can give one teammate is 1.5 times an even share.

| Team size | Even share | Cap |
| --- | --- | --- |
| 3 | 30 | 45 |
| 4 | 20 | 30 |
| 5 | 15 | 22 |
| 6 | 12 | 18 |

## Tests

```powershell
npm test --prefix contracts
```

Six tests: the split with secret points, a rule-breaking ballot, the deadline, a two-member team, the guards
(voting early, double voting, early payout) and a six-member team. They run on a local chain with stand-in tokens.

The web app currently creates tables of exactly three.
