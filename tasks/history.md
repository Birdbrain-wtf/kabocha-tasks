# Find Kabocha's early blocks

**One-off work. Open to anyone who ran a Kabocha node before 2026. Pay proposed, not voted.**

No node we can reach holds Kabocha's first blocks. The public peer starts from a recent point and has no block 1. Without the early blocks nobody can check the chain's history from its start in 2022, and an archive node cannot be complete.

## What we are looking for

A copy of a Kabocha node's database that goes back to block 1, or as far back as you have. An old collator, an old RPC node or a backup of either would do. The 2022 client's database is fine.

## What to do

1. Do not upgrade or resync the old node first. That can throw the old blocks away
2. Stop the node and copy its database folder somewhere safe
3. Tell us on this job's issue what you have: the client version, the first and last block, the size
4. We agree how to move it. You keep your copy

## Done when

A node anyone can reach serves block 1, and every block from there links to today's head.

## Pay (proposed, not voted)

A fixed KAB amount, named in the operator budget proposal that follows referendum 13 and paid when the history is being served. Nothing is paid until holders vote that budget.
