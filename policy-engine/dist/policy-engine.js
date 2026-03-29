"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PolicyEngine = void 0;
// In-memory daily spend tracker: key = "address:YYYY-MM-DD"
const dailySpend = new Map();
function todayKey(address) {
    return `${address}:${new Date().toISOString().slice(0, 10)}`;
}
class PolicyEngine {
    validateTransaction(tx, policy) {
        if (!policy.allowedActions.includes(tx.action)) {
            return { allowed: false, reason: `Action '${tx.action}' is not permitted` };
        }
        if (!this.isWhitelisted(tx.to, policy)) {
            return { allowed: false, reason: `dApp '${tx.to}' is not whitelisted` };
        }
        const limitCheck = this.checkDailyLimit(tx.from, tx.amount, policy);
        if (!limitCheck.allowed)
            return limitCheck;
        // Commit spend
        const key = todayKey(tx.from);
        dailySpend.set(key, (dailySpend.get(key) ?? 0) + tx.amount);
        return { allowed: true };
    }
    checkDailyLimit(address, amount, policy) {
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
    isWhitelisted(dapp, policy) {
        return policy.whitelistedDapps.includes(dapp);
    }
    getDailySpent(address) {
        return dailySpend.get(todayKey(address)) ?? 0;
    }
}
exports.PolicyEngine = PolicyEngine;
