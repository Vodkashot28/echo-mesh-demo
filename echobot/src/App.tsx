import { useState } from "react";
import PolicyForm from "./components/PolicyForm";
import TradeProposal from "./components/TradeProposal";
import ActivityLog from "./components/ActivityLog";
import { Policy } from "./lib/policyEngine";
import { ReasoningLogEntry } from "./lib/reasoningLog";

const tabs = ["Safe Trader", "Artifact Auditor"] as const;
type Tab = (typeof tabs)[number];

const proposals = [
  {
    action: "Rebalance 5 TON → USDT",
    actionType: "swap",
    dapp: "STON.fi",
    amount: 5,
    from: "EQDemo000000000000000000000000000000000000000000",
    reasoning: "Impermanent loss risk detected on TON/USDT pool. Rebalancing to stablecoin reduces exposure by ~18%.",
  },
  {
    action: "Swap 20 TON on UnknownDEX",
    actionType: "swap",
    dapp: "UnknownDEX",
    amount: 20,
    from: "EQDemo000000000000000000000000000000000000000000",
    reasoning: "Arbitrage opportunity detected. High risk — dApp not whitelisted, exceeds daily limit.",
  },
];

const defaultPolicy: Policy = {
  dailySpendLimit: 10,
  whitelistedDapps: ["STON.fi"],
  allowedActions: ["swap", "transfer"],
};

export default function App() {
  const [tab, setTab] = useState<Tab>("Safe Trader");
  const [policy, setPolicy] = useState<Policy>(defaultPolicy);
  const [log, setLog] = useState<ReasoningLogEntry[]>([]);
  const [proposalIdx, setProposalIdx] = useState(0);

  function handleSettled(entry: ReasoningLogEntry) {
    setLog((prev) => [entry, ...prev.filter((e) => e.id !== entry.id)]);
    setProposalIdx((i) => (i + 1) % proposals.length);
  }

  return (
    <div style={{ fontFamily: "sans-serif", maxWidth: 480, margin: "0 auto", padding: 16 }}>
      <h2 style={{ margin: "0 0 12px" }}>🔐 EchoBot</h2>

      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        {tabs.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            style={{
              flex: 1, padding: "8px 0",
              background: tab === t ? "#0088cc" : "#eee",
              color: tab === t ? "#fff" : "#333",
              border: "none", borderRadius: 8, cursor: "pointer",
              fontWeight: tab === t ? 600 : 400,
            }}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "Safe Trader" && (
        <>
          <PolicyForm policy={policy} onChange={setPolicy} />
          <TradeProposal proposal={proposals[proposalIdx]} policy={policy} onSettled={handleSettled} />
          <ActivityLog entries={log} />
        </>
      )}

      {tab === "Artifact Auditor" && (
        <div style={{ padding: 16, background: "#f5f5f5", borderRadius: 8 }}>
          <p>🔍 Artifact Auditor</p>
          <p style={{ fontSize: 13, color: "#666" }}>Agent reasoning logs from TON Storage.</p>
          {log.map((e) => (
            <div key={e.id} style={{ padding: 8, borderBottom: "1px solid #ddd", fontSize: 13, display: "flex", justifyContent: "space-between" }}>
              <strong>{e.action}</strong>
              <span style={{ color: e.status === "approved" ? "#28a745" : "#dc3545" }}>
                {e.status === "approved" ? "✅" : "❌"} {e.status}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
