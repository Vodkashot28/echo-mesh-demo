# Policy Engine

Agent permission enforcement with split-key architecture for TON Wallet v5.

## Features
- Zod-validated policy schema (daily spend limit, whitelisted dApps, allowed actions)
- In-memory daily spend tracking per address
- Split-key: owner key stays with user, operator key used by agent
- Transaction validation against active policy

## Usage
```ts
import { PolicyEngine, PolicySchema, SplitKey } from "./src/index";

const policy = PolicySchema.parse({
  dailySpendLimit: 10,
  whitelistedDapps: ["EQB...stonfi"],
  allowedActions: ["swap", "transfer"],
});

const engine = new PolicyEngine();
const result = engine.validateTransaction({ from: "EQ...", to: "EQB...stonfi", amount: 5, action: "swap" }, policy);
```
