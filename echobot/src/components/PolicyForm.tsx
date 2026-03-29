import { Policy } from "../lib/policyEngine";

interface Props {
  policy: Policy;
  onChange: (p: Policy) => void;
}

export default function PolicyForm({ policy, onChange }: Props) {
  return (
    <div style={{ background: "#f0f8ff", borderRadius: 8, padding: 12, marginBottom: 12 }}>
      <strong>Agent Policy</strong>
      <div style={{ marginTop: 8 }}>
        <label style={{ fontSize: 13 }}>Daily Spend Limit (TON)</label>
        <input
          type="number"
          value={policy.dailySpendLimit}
          onChange={(e) => onChange({ ...policy, dailySpendLimit: Number(e.target.value) })}
          style={{ display: "block", width: "100%", marginTop: 4, padding: 6, borderRadius: 6, border: "1px solid #ccc" }}
        />
      </div>
      <div style={{ marginTop: 8 }}>
        <label style={{ fontSize: 13 }}>Whitelisted dApps (comma-separated)</label>
        <input
          type="text"
          value={policy.whitelistedDapps.join(", ")}
          onChange={(e) =>
            onChange({ ...policy, whitelistedDapps: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })
          }
          style={{ display: "block", width: "100%", marginTop: 4, padding: 6, borderRadius: 6, border: "1px solid #ccc" }}
        />
      </div>
      <div style={{ marginTop: 8 }}>
        <label style={{ fontSize: 13 }}>Allowed Actions (comma-separated)</label>
        <input
          type="text"
          value={policy.allowedActions.join(", ")}
          onChange={(e) =>
            onChange({ ...policy, allowedActions: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })
          }
          style={{ display: "block", width: "100%", marginTop: 4, padding: 6, borderRadius: 6, border: "1px solid #ccc" }}
        />
      </div>
    </div>
  );
}
