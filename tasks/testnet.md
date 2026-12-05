# Run a Kabocha test network

**One-off work. Open to anyone who has run a Substrate parachain and its relay chain. Pay proposed, not voted.**

Kabocha has no public test network. A new runtime is tried today in two private ways: a copy of the live chain's state forked with Chopsticks, and a short local relay test that runs a relay chain and a Kabocha collator on a throwaway machine and then switches them off. Both live in [`kabocha-runtime/scripts`](https://github.com/Birdbrain-wtf/kabocha-runtime/tree/main/scripts) (`rehearse.sh` and `relay-test.sh`). Neither stays up, so nobody else can connect a wallet, try a feature before it reaches the live chain or test a tool against Kabocha without real KAB.

This task turns the relay test into a network that stays up.

## What it is

| Part | What it must do |
| --- | --- |
| Relay chain | A small relay chain of its own (a local Westend or Paseo spec is fine), or a slot on Paseo if one can be had. Kabocha gets a core and produces blocks |
| Kabocha | At least one collator running the same runtime as the live chain, started from a copy of the live chain's state so accounts and balances look real. Session keys are throwaway, never a live collator's |
| Endpoint | A public `wss://` endpoint anyone can connect to, with its genesis hash written next to it |
| Test KAB | A way for anyone to get test KAB, a faucet or a written request. Test KAB has no value and says so wherever it is handed out |
| Refresh | One script that restarts the network from a newer copy of the live chain |
| Try a runtime | One script that puts a candidate runtime on the test network the same way the live chain would get it (authorise, then apply), and prints what changed |

## Done when

The endpoint has answered for 14 days in a row, checked from Birdbrain's box the same way public RPC endpoints are checked on this board. The two scripts and a short page on how to connect are in a pull request to [`kabocha-runtime`](https://github.com/Birdbrain-wtf/kabocha-runtime), and someone other than you has refreshed the network and tried a runtime with them.

The machine can be yours or Birdbrain's. If it is yours, say in your offer who pays for it and what happens to the network if you stop.

## Pay (proposed, not voted)

A reward in KAB that opens at a floor and rises each week until someone takes the work, up to a ceiling. Both figures would be named in the operator budget proposal that follows referendum 13. Once your offer is accepted the amount is fixed and held for you in Kabocha's treasury. It cannot be moved until the work has been reviewed and the network has run its 14 days. Keeping the network up after that would be a monthly job, not part of this task. Nothing is paid until holders vote that budget. The full rule is in the [README](../README.md#pay).
