"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SplitKey = void 0;
const crypto_1 = require("@ton/crypto");
const crypto_2 = require("@ton/crypto");
class SplitKey {
    constructor() {
        this.operatorKeyPair = null;
    }
    async generateOperatorKey() {
        const mnemonic = await (0, crypto_1.mnemonicNew)();
        this.operatorKeyPair = await (0, crypto_1.mnemonicToPrivateKey)(mnemonic);
        return { mnemonic, publicKey: Buffer.from(this.operatorKeyPair.publicKey) };
    }
    signWithOperatorKey(message) {
        if (!this.operatorKeyPair)
            throw new Error("Operator key not initialized");
        return Buffer.from((0, crypto_2.sign)(message, this.operatorKeyPair.secretKey));
    }
    verifyOwnerKey(message, signature, ownerPublicKey) {
        return (0, crypto_2.signVerify)(message, signature, ownerPublicKey);
    }
}
exports.SplitKey = SplitKey;
