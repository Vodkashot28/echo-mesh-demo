import { useState } from "react";
import { ReasoningLogEntry, getLog } from "../lib/reasoningLog";

const statusColor: Record<string, string> = {
  approved: "#28a745",
  rejected: "#dc3545",
  blocked: "#e67e00",
};

export default function ActivityLog({ entries }: { entries: ReasoningLogEntry[] }) {
  const [expanded, setExpanded] = useState<number | null>(null);
  const [verified, setVerified] = useState<Record<number, ReasoningLogEntry>>({});

  if (!entries.length) return <p style={{ fontSize: 13, color: "#999" }}>No activity yet.</p>;

  return (
    <div>
      <strong>Activity Log</strong>
      {entries.map((e) => (
        <div key={e.id} style={{ borderBottom: "1px solid #eee", padding: "8px 0" }}>
          <div
            style={{ display: "flex", justifyContent: "space-between", cursor: "pointer" }}
            onClick={() => setExpanded(expanded === e.id ? null : e.id)}
          >
            <span style={{ fontSize: 13 }}>{e.action}</span>
            <span style={{ fontSize: 11, color: statusColor[e.status], fontWeight: 600 }}>
              {e.status.toUpperCase()} ▾
            </span>
          </div>

          <div style={{ fontSize: 11, color: "#999" }}>
            {e.actionType} · {e.dapp} · {new Date(e.timestamp).toLocaleTimeString()}
          </div>

          {expanded === e.id && (
            <div style={{ marginTop: 6, padding: 8, background: "#f9f9f9", borderRadius: 6, fontSize: 12 }}>
              {e.steps.map((s) => (
                <div key={s.check} style={{ color: s.passed ? "#28a745" : "#dc3545", marginBottom: 2 }}>
                  {s.passed ? "✓" : "✗"} <strong>{s.check}</strong>: {s.detail}
                </div>
              ))}
              {e.blockReason && (
                <div style={{ marginTop: 4, color: "#e67e00" }}>🚫 {e.blockReason}</div>
              )}
              {e.txHash && (
                <div style={{ marginTop: 4, color: "#0088cc" }}>🔗 tx: {e.txHash}</div>
              )}
              {e.cid && (
                <div style={{ marginTop: 4 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={{ color: "#555" }}>📦 CID:</span>
                    <code style={{ fontSize: 10, color: "#333" }}>{e.cid.slice(0, 20)}…</code>
                    <button
                      style={{ fontSize: 10, padding: "1px 6px", cursor: "pointer" }}
                      onClick={async () => {
                        const result = await getLog(e.id);
                        if (result) setVerified(v => ({ ...v, [e.id]: result as ReasoningLogEntry }));
                      }}
                    >
                      Verify
                    </button>
                  </div>
                  {verified[e.id] && (
                    <div style={{ marginTop: 6, padding: 6, background: "#eaffea", borderRadius: 4, fontSize: 11 }}>
                      <strong>✅ Verified from TON Storage</strong>
                      {verified[e.id].steps.map((s) => (
                        <div key={s.check} style={{ color: s.passed ? "#28a745" : "#dc3545" }}>
                          {s.passed ? "✓" : "✗"} {s.check}: {s.detail}
                        </div>
                      ))}
                      {verified[e.id].blockReason && (
                        <div style={{ color: "#e67e00" }}>🚫 {verified[e.id].blockReason}</div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
