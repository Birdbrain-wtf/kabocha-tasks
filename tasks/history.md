# Find Kabocha's early blocks

**One-off work. Open to anyone who ran a Kabocha node before 2026. Pay proposed, not voted.**

**Update, 4 December 2026.** Half of this is found. An old node holds every block and its full state from block 1 (27 June 2022) to block 4,956,551 (26 November 2024), and a copy of its database is on its way to Birdbrain's box.

Blocks 4,956,552 to 8,330,557 (November 2024 to May 2026) are still missing. The nodes running today started from a copy of the state at block 8,330,558 and hold no blocks before it. Until that stretch turns up, nobody can check the chain's history from end to end, and an archive node cannot be complete.

## What we are looking for

A copy of a Kabocha node's database that holds any block from 4,956,552 to 8,330,557. A node that ran at any point between November 2024 and May 2026 may have them. An old collator, an old RPC node or a backup of either would do. The 2022 client's database is fine.

## What to do

1. Do not upgrade or resync the old node first. That can throw the old blocks away
2. Stop the node and copy its database folder somewhere safe
3. Tell us on this job's issue what you have: the client version, the first and last block, the size
4. We agree how to move it. You keep your copy

## Done when

A node anyone can reach serves block 1, and every block from there links to today's head.

## Pay (proposed, not voted)

A reward in KAB that opens at a floor and rises each week until someone takes the work, up to a ceiling. Both figures are named in the operator budget proposal that follows referendum 13. Once your offer is accepted the amount is fixed and held for you in Kabocha's treasury. It cannot be moved until the history has been checked and is being served. Nothing is paid until holders vote that budget. The full rule is in the [README](../README.md#pay).
