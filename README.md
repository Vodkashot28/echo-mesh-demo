# EchoMesh — Secure AI Agent Infrastructure for TON

> "The secure operating system for AI agents on TON."

EchoMesh bridges AI autonomy and user security by combining a policy-first **Agent Permission Engine** with a standardized **TON-MCP Gateway**.

---

## Project Structure

```
AI-hackathon/
├── policy-engine/       # Split-key architecture & policy validation logic
├── ton-mcp-gateway/     # MCP server exposing TON primitives to AI models
└── echobot/             # React/Vite demo UI (Telegram Mini App)
```

---

## Packages

### `policy-engine`
Core policy enforcement library. Validates agent transactions against user-defined rules:
- Daily spend limits
- Whitelisted dApp addresses
- Allowed action types (e.g. `swap`, `transfer`)
- Split-key model: user holds owner key, agent operates via limited operator key

### `ton-mcp-gateway`
MCP server that exposes TON blockchain data to AI models via standard tools:
- `get_balance` — fetch TON balance for an address
- `get_jettons` — Jetton balances *(placeholder, see TODO)*
- `get_nfts` — NFT ownership *(placeholder, see TODO)*
- `resolve_dns` — TON DNS resolution *(placeholder, see TODO)*

### `echobot`
React + Vite demo app with two views:
- **Safe Trader** — configure policy, review & approve/reject AI trade proposals
- **Artifact Auditor** — inspect immutable reasoning logs stored on TON Storage

---

## Getting Started

```bash
# Policy Engine
cd policy-engine && npm install && npm run build

# TON MCP Gateway
cd ton-mcp-gateway && npm install && npm run build

# EchoBot UI
cd echobot && npm install && npm run dev
```

---

## Key TON Primitives Used

| Primitive | Usage |
|---|---|
| Wallet v5 | Flexible permissions, multi-credential support |
| TON Storage | Immutable agent reasoning logs |
| TON DNS | Human-readable agent communication |
| TON Connect | Telegram login & policy signing |
| Payment Channels | Fast, low-fee agent transactions |

---

## Demo Flow

1. User sets a policy: *"Max 10 TON/day, only STON.fi trades"*
2. Agent monitors market via MCP Gateway and proposes a trade
3. Policy Engine validates the proposal against the user's rules
4. On approval, the trade executes and reasoning is logged to TON Storage
5. User can click **"Why?"** to inspect the full decision trace
