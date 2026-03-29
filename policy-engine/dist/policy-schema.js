"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PolicySchema = void 0;
const zod_1 = require("zod");
exports.PolicySchema = zod_1.z.object({
    dailySpendLimit: zod_1.z.number().positive().describe("Max TON to spend per day"),
    whitelistedDapps: zod_1.z.array(zod_1.z.string()).describe("Allowed dApp contract addresses"),
    allowedActions: zod_1.z.array(zod_1.z.string()).describe("Permitted action types e.g. 'swap', 'transfer'"),
});
