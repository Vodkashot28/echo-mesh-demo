import { TonClient4 } from "@ton/ton";

const ENDPOINT = "https://mainnet-v4.tonhub.com";

let client: TonClient4 | null = null;

export function getClient(): TonClient4 {
  if (!client) client = new TonClient4({ endpoint: ENDPOINT });
  return client;
}
