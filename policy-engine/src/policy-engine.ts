import { Policy } from "./policy-schema.js";

export interface Transaction {
  from: string;
  to: string;
  amount: number; // in TON
  action: string;
}

export interface ValidationResult {
  allowed: boolean;
  reason?: string;
}

// In-memory daily spend tracker: key = "address:YYYY-MM-DD"
const dailySpend = new Map<string, number>();

function todayKey(address: string): string {
  return `${address}:${new Date().toISOString().slice(0, 10)}`;
}

export class PolicyEngine {
  validateTransaction(tx: Transaction, policy: Policy): ValidationResult {
    if (!policy.allowedActions.includes(tx.action)) {
      return { allowed: false, reason: `Action '${tx.action}' is not permitted` };
    }
    if (!this.isWhitelisted(tx.to, policy)) {
      return { allowed: false, reason: `dApp '${tx.to}' is not whitelisted` };
    }
    const limitCheck = this.checkDailyLimit(tx.from, tx.amount, policy);
    if (!limitCheck.allowed) return limitCheck;

    // Commit spend
    const key = todayKey(tx.from);
    dailySpend.set(key, (dailySpend.get(key) ?? 0) + tx.amount);
    return { allowed: true };
  }

  checkDailyLimit(address: string, amount: number, policy: Policy): ValidationResult {
    const key = todayKey(address);
    const spent = dailySpend.get(key) ?? 0;
    if (spent + amount > policy.dailySpendLimit) {
      return {
        allowed: false,
        reason: `Daily limit exceeded: ${spent + amount} TON > ${policy.dailySpendLimit} TON`,
      };
    }
    return { allowed: true };
  }

  isWhitelisted(dapp: string, policy: Policy): boolean {
    return policy.whitelistedDapps.includes(dapp);
  }

  getDailySpent(address: string): number {
    return dailySpend.get(todayKey(address)) ?? 0;
  }
}
