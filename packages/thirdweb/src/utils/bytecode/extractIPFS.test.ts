import { describe, expect, it } from "vitest";
import {
  DOODLES_CONTRACT,
  USDT_CONTRACT,
} from "../../../test/src/test-contracts.js";
import { getBytecode } from "../../contract/actions/get-bytecode.js";
import { extractIPFSUri } from "./extractIPFS.js";

// skip this test suite if there is no secret key available to test with
// TODO: remove reliance on secret key during unit tests entirely
describe.runIf(process.env.TW_SECRET_KEY)("extractIPFSUri", () => {
  it("works if ipfs is there", async () => {
    //  get some bytecode
    const bytecode = await getBytecode(DOODLES_CONTRACT);
    //  extract IPFS hash
    const ipfsHash = extractIPFSUri(bytecode);

    // DOODLES bytecode contains an IPFS hash
    expect(ipfsHash).toMatchInlineSnapshot(
      `"ipfs://QmRKWTE2aFc8VZdsHAZ8B7vMStPBFwn4AQr7WGUhjkuJWb"`,
    );
  });

  it("does not work if ipfs is not there", async () => {
    //  get some bytecode
    const bytecode = await getBytecode(USDT_CONTRACT);
    //  extract IPFS hash
    const ipfsHash = extractIPFSUri(bytecode);

    // USDC bytecode does not contain an IPFS hash
    expect(ipfsHash).toMatchInlineSnapshot("undefined");
  });
});

describe("extractIPFSUri (offline)", () => {
  it("returns undefined for bytecode too short or without a CBOR region", () => {
    // Too short to hold the trailing 2-byte CBOR length suffix, or the
    // encoded length points to an empty CBOR region. Per the docstring these
    // should return undefined rather than throwing while decoding.
    for (const bytecode of [
      "0x",
      "0x00",
      "0xaa",
      "0x0000",
      "0x000000",
      "0x00000000",
    ]) {
      expect(extractIPFSUri(bytecode)).toBeUndefined();
    }
  });

  it("extracts the IPFS uri from bytecode with CBOR metadata", () => {
    // a1 (map, 1 pair) 64 69706673 ("ipfs") 5822 (34-byte string) <multihash>
    const multihash = `1220${"ab".repeat(32)}`;
    const cbor = `a16469706673${`5822${multihash}`}`;
    const lengthSuffix = (cbor.length / 2).toString(16).padStart(4, "0");
    const bytecode = `0x6080604052${cbor}${lengthSuffix}`;

    expect(extractIPFSUri(bytecode)?.startsWith("ipfs://Qm")).toBe(true);
  });
});
