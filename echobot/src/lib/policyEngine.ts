export interface Policy {
  dailySpendLimit: number;
  whitelistedDapps: string[];
  allowedActions: string[];
}

export interface Transaction {
  from: string;
  to: string;
  amount: number;
  action: string;
}

export interface ValidationResult {
  allowed: boolean;
  reason?: string;
}

// In-memory daily spend: "address:YYYY-MM-DD" -> TON spent
const dailySpend = new Map<string, number>();

function todayKey(address: string) {
  return `${address}:${new Date().toISOString().slice(0, 10)}`;
}

export function validateTransaction(tx: Transaction, policy: Policy): ValidationResult {
  if (!policy.allowedActions.includes(tx.action))
    return { allowed: false, reason: `Action '${tx.action}' not permitted by policy` };

  if (!policy.whitelistedDapps.some((d) => tx.to.toLowerCase().includes(d.toLowerCase())))
    return { allowed: false, reason: `dApp '${tx.to}' is not whitelisted` };

  const key = todayKey(tx.from);
  const spent = dailySpend.get(key) ?? 0;
  if (spent + tx.amount > policy.dailySpendLimit)
    return {
      allowed: false,
      reason: `Daily limit exceeded: ${spent + tx.amount} TON > ${policy.dailySpendLimit} TON`,
    };

  dailySpend.set(key, spent + tx.amount);
  return { allowed: true };
}

export function getDailySpent(address: string): number {
  return dailySpend.get(todayKey(address)) ?? 0;
}
