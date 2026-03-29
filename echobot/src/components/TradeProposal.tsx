import { useState } from "react";
import { Policy, validateTransaction } from "../lib/policyEngine";
import { appendLog, ReasoningLogEntry } from "../lib/reasoningLog";

interface Proposal {
  action: string;
  actionType: string;   // e.g. "swap", "rebalance", "dns_renewal"
  dapp: string;
  amount: number;
  from: string;
  reasoning: string;
}

interface Props {
  proposal: Proposal;
  policy: Policy;
  onSettled: (entry: ReasoningLogEntry) => void;
}

export default function TradeProposal({ proposal, policy, onSettled }: Props) {
  const [status, setStatus] = useState<"pending" | "approved" | "rejected">("pending");
  const [showWhy, setShowWhy] = useState(false);
  const [blockReason, setBlockReason] = useState<string | undefined>();

  function buildSteps(tx: typeof proposal) {
    const actionOk = policy.allowedActions.includes(tx.actionType);
    const dappOk = policy.whitelistedDapps.some((d) => tx.dapp.toLowerCase().includes(d.toLowerCase()));
    const spent = 0; // simplified; real value from getDailySpent
    const limitOk = spent + tx.amount <= policy.dailySpendLimit;
    return [
      { check: "Action permitted", passed: actionOk, detail: `'${tx.actionType}' in [${policy.allowedActions.join(", ")}]` },
      { check: "dApp whitelisted", passed: dappOk, detail: `'${tx.dapp}' in [${policy.whitelistedDapps.join(", ")}]` },
      { check: "Daily limit", passed: limitOk, detail: `${spent + tx.amount} TON / ${policy.dailySpendLimit} TON` },
    ];
  }

  async function handleApprove() {
    const result = validateTransaction(
      { from: proposal.from, to: proposal.dapp, amount: proposal.amount, action: proposal.actionType },
      policy
    );
    const steps = buildSteps(proposal);
    if (result.allowed) {
      setStatus("approved");
      onSettled(await appendLog({ ...proposal, status: "approved", steps }));
    } else {
      setBlockReason(result.reason);
      onSettled(await appendLog({ ...proposal, status: "blocked", steps, blockReason: result.reason }));
    }
  }

  async function handleReject() {
    setStatus("rejected");
    onSettled(await appendLog({ ...proposal, status: "rejected", steps: buildSteps(proposal) }));
  }

  if (status !== "pending") {
    return (
      <div style={{ padding: 12, borderRadius: 8, background: status === "approved" ? "#e6ffe6" : "#ffe6e6", marginBottom: 12 }}>
        {status === "approved" ? "✅ Trade approved & executed." : "❌ Trade rejected."}
      </div>
    );
  }

  return (
    <div style={{ border: "1px solid #ddd", borderRadius: 8, padding: 12, marginBottom: 12 }}>
      <strong>📊 Trade Proposal</strong>
      <p style={{ margin: "8px 0 2px" }}>{proposal.action}</p>
      <p style={{ margin: 0, fontSize: 12, color: "#888" }}>
        {proposal.actionType} · via {proposal.dapp} · {proposal.amount} TON
      </p>

      {showWhy && (
        <div style={{ marginTop: 8, padding: 8, background: "#fffbe6", borderRadius: 6, fontSize: 13 }}>
          💡 <strong>Why?</strong> {proposal.reasoning}
          <div style={{ marginTop: 6 }}>
            {buildSteps(proposal).map((s) => (
              <div key={s.check} style={{ fontSize: 12, color: s.passed ? "#28a745" : "#dc3545" }}>
                {s.passed ? "✓" : "✗"} {s.check}: {s.detail}
              </div>
            ))}
          </div>
        </div>
      )}

      {blockReason && (
        <div style={{ marginTop: 8, padding: 8, background: "#ffe6e6", borderRadius: 6, fontSize: 13, color: "#c00" }}>
          🚫 <strong>Policy blocked:</strong> {blockReason}
        </div>
      )}

      <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
        <button onClick={handleApprove} style={{ flex: 1, padding: 8, background: "#28a745", color: "#fff", border: "none", borderRadius: 6, cursor: "pointer" }}>Approve</button>
        <button onClick={handleReject} style={{ flex: 1, padding: 8, background: "#dc3545", color: "#fff", border: "none", borderRadius: 6, cursor: "pointer" }}>Reject</button>
        <button onClick={() => setShowWhy(!showWhy)} style={{ padding: 8, background: "#f0f0f0", border: "none", borderRadius: 6, cursor: "pointer" }}>Why?</button>
      </div>
    </div>
  );
}
