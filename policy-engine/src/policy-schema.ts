import { z } from "zod";

export const PolicySchema = z.object({
  dailySpendLimit: z.number().positive().describe("Max TON to spend per day"),
  whitelistedDapps: z.array(z.string()).describe("Allowed dApp contract addresses"),
  allowedActions: z.array(z.string()).describe("Permitted action types e.g. 'swap', 'transfer'"),
});

export type Policy = z.infer<typeof PolicySchema>;
