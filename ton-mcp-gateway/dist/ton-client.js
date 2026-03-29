import { TonClient4 } from "@ton/ton";
const ENDPOINT = "https://mainnet-v4.tonhub.com";
let client = null;
export function getClient() {
    if (!client)
        client = new TonClient4({ endpoint: ENDPOINT });
    return client;
}
