# Review the spec 100 code

**One-off work. Open to anyone who can read a Substrate runtime. Pay proposed, not voted.**

Spec 100 is Kabocha's first upgrade since 2022. KAB holders approved it in referendum 13 on 8 December 2026. Birdbrain wrote the upgrade and has tested it, and a machine review has been through it. Nobody outside Birdbrain has yet published a review. Holders deserve one.

## What to read

The code is public at [Birdbrain-wtf/kabocha-spec-100](https://github.com/Birdbrain-wtf/kabocha-spec-100), tag `minimal-v100-rc3`. Its README says what changes and how to rebuild the exact bytes the referendum approves.

## What we ask for

- Rebuild the runtime with srtool and say whether your hash matches `0x5eff3ce13642b975e01ee0d6ddd5fb2cf69668356deef9f133d94260c7cd6637`
- Read the storage migrations and say whether balances, identities, vote locks and supply carry over
- Read the XCM configuration and say where KAB can and cannot go
- Check `docs/security-backports.json` against the pinned SDK commit
- Anything else you think a holder should know before the code is applied

## Done when

Your written review is posted in public, on this job's issue or linked from it, under a name or handle people can check. A review that finds faults counts the same as one that finds none.

## Pay (proposed, not voted)

A reward in KAB that opens at a floor and rises each week until someone takes the work, up to a ceiling. Both figures are named in the operator budget proposal that follows referendum 13. Once your offer is accepted the amount is fixed and held for you in Kabocha's treasury. It cannot be moved until someone outside Birdbrain has confirmed the review covers what was asked. Birdbrain wrote the code under review, so it does not judge the review, and what you conclude has no bearing on the amount. Nothing is paid until holders vote that budget. The full rule is in the [README](../README.md#pay).
