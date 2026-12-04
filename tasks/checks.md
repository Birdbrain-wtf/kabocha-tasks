# Build the missing checks

**One-off work. Open to anyone who writes TypeScript and knows a Substrate node's RPC. Pay proposed, not voted.**

Every job on this board is meant to be measured from outside. Two checks run today: a node's p2p port answers, and an RPC endpoint reports Kabocha's genesis and a head within ten blocks of ours. Three more are promised on the job pages and not built.

The checker's code is in [`checker/tasks.ts`](../checker/tasks.ts). It runs on Birdbrain's box every ten minutes, holds no keys and writes one line per check.

## The three checks

| Check | For | What it must show |
| --- | --- | --- |
| Synced to head | [Rung 1](../jobs/node.md) | An operator's node, named by its peer ID, is connected and within ten blocks of the head. Our nodes run with safe RPC methods only, so the peer list has to come from somewhere other than a public call |
| Blocks authored | [Rung 3](../jobs/collator.md) | For each session, the blocks an account authored against the slots it was due, read on chain |
| Archive answers | [Archive node](../jobs/archive.md) | An account's balance at a random old block matches a second reading, every hour |

## Done when

A pull request to this repository adds a check, with a run against the live chain shown in the pull request, and Birdbrain's box is running it. Each check can be offered and finished on its own.

## Pay (proposed, not voted)

A reward in KAB that opens at a floor and rises each week until someone takes the work, up to a ceiling. Both figures are named in the operator budget proposal that follows referendum 13. Once your offer is accepted the amount is fixed and held for you in Kabocha's treasury. It cannot be moved until the check has been reviewed and is running. Each check carries its own reward. Nothing is paid until holders vote that budget. The full rule is in the [README](../README.md#pay).
