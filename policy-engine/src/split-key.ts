import { mnemonicNew, mnemonicToPrivateKey, KeyPair } from "@ton/crypto";
import { sign, signVerify } from "@ton/crypto";

export class SplitKey {
  private operatorKeyPair: KeyPair | null = null;

  async generateOperatorKey(): Promise<{ mnemonic: string[]; publicKey: Buffer }> {
    const mnemonic = await mnemonicNew();
    this.operatorKeyPair = await mnemonicToPrivateKey(mnemonic);
    return { mnemonic, publicKey: Buffer.from(this.operatorKeyPair.publicKey) };
  }

  signWithOperatorKey(message: Buffer): Buffer {
    if (!this.operatorKeyPair) throw new Error("Operator key not initialized");
    return Buffer.from(sign(message, this.operatorKeyPair.secretKey));
  }

  verifyOwnerKey(message: Buffer, signature: Buffer, ownerPublicKey: Buffer): boolean {
    return signVerify(message, signature, ownerPublicKey);
  }
}
