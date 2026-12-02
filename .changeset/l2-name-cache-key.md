---
"thirdweb": patch
---

Fix `resolveL2Name` caching a name under the same key for every resolver chain, so a Basename resolved on Base was returned for Base Sepolia (and vice versa) for one minute
