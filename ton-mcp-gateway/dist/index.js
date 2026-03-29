import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema, } from "@modelcontextprotocol/sdk/types.js";
import { Address, fromNano } from "@ton/ton";
import { getClient } from "./ton-client.js";
const server = new Server({ name: "ton-mcp-gateway", version: "0.1.0" }, { capabilities: { tools: {} } });
server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: [
        {
            name: "get_balance",
            description: "Get TON balance for an address",
            inputSchema: {
                type: "object",
                properties: { address: { type: "string" } },
                required: ["address"],
            },
        },
        {
            name: "get_jettons",
            description: "Get Jetton balances for an address",
            inputSchema: {
                type: "object",
                properties: { address: { type: "string" } },
                required: ["address"],
            },
        },
        {
            name: "get_nfts",
            description: "Get NFTs owned by an address",
            inputSchema: {
                type: "object",
                properties: { address: { type: "string" } },
                required: ["address"],
            },
        },
        {
            name: "resolve_dns",
            description: "Resolve a TON DNS name to an address",
            inputSchema: {
                type: "object",
                properties: { domain: { type: "string" } },
                required: ["domain"],
            },
        },
    ],
}));
server.setRequestHandler(CallToolRequestSchema, async (req) => {
    const client = getClient();
    const { name, arguments: args } = req.params;
    try {
        if (name === "get_balance") {
            const addr = Address.parse(args.address);
            const last = await client.getLastBlock();
            const account = await client.getAccount(last.last.seqno, addr);
            const balance = account.account.balance.coins;
            return { content: [{ type: "text", text: `${fromNano(balance)} TON` }] };
        }
        if (name === "get_jettons") {
            // Jetton data requires indexer; return placeholder pointing to toncenter
            return {
                content: [
                    {
                        type: "text",
                        text: `Jetton lookup for ${args.address}: use https://toncenter.com/api/v3/jetton/wallets?owner_address=${args.address}`,
                    },
                ],
            };
        }
        if (name === "get_nfts") {
            return {
                content: [
                    {
                        type: "text",
                        text: `NFT lookup for ${args.address}: use https://toncenter.com/api/v3/nft/items?owner_address=${args.address}`,
                    },
                ],
            };
        }
        if (name === "resolve_dns") {
            return {
                content: [
                    {
                        type: "text",
                        text: `DNS resolution for ${args.domain}: use https://toncenter.com/api/v3/dns/resolve?name=${args.domain}`,
                    },
                ],
            };
        }
        throw new Error(`Unknown tool: ${name}`);
    }
    catch (e) {
        return { content: [{ type: "text", text: `Error: ${e.message}` }], isError: true };
    }
});
const transport = new StdioServerTransport();
await server.connect(transport);
