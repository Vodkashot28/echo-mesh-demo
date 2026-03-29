import { TonStorageClient } from "@ton/storage";

export type LogEntryStatus = "approved" | "rejected" | "blocked";

export interface ReasoningStep {
  check: string;
  passed: boolean;
  detail: string;
}

export interface ReasoningLogEntry {
  id: number;
  timestamp: string;
  action: string;         // human-readable label e.g. "Swap 3 TON → USDT"
  actionType: string;     // e.g. "rebalance", "swap", "dns_renewal"
  dapp: string;
  amount: number;
  from: string;
  status: LogEntryStatus;
  steps: ReasoningStep[];
  blockReason?: string;
  txHash?: string;        // populated on execution
  cid?: string;           // TON Storage content ID
}

const entries: ReasoningLogEntry[] = [];

const tonStorage = new TonStorageClient({ endpoint: "https://ton-storage.net" });

export async function appendLog(entry: Omit<ReasoningLogEntry, "id" | "timestamp">): Promise<ReasoningLogEntry> {
  const record: ReasoningLogEntry = {
    id: Date.now(),
    timestamp: new Date().toISOString(),
    ...entry,
  };
  entries.unshift(record);

  record.cid = await tonStorage.put(JSON.stringify(record));
  return record;
}

export async function getLog(id: number): Promise<ReasoningLogEntry | undefined>;
export async function getLog(): Promise<ReasoningLogEntry[]>;
export async function getLog(id?: number): Promise<ReasoningLogEntry | ReasoningLogEntry[] | undefined> {
  if (id === undefined) return entries;

  const entry = entries.find(e => e.id === id);
  if (entry?.cid) {
    const data = await tonStorage.get(entry.cid);
    return JSON.parse(data) as ReasoningLogEntry;
  }
  return entry;
}

export function clearLog(): void {
  entries.length = 0;
}
