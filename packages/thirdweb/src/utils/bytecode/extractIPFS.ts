import { base58Encode } from "../base58/encode.js";
import { hexToBytes } from "../encoding/to-bytes.js";
import { decode } from "./cbor-decode.js";
import { ensureBytecodePrefix } from "./prefix.js";

/**
 * Extracts the IPFS URI from the given bytecode.
 * @param bytecode - The bytecode to extract the IPFS URI from.
 * @returns The IPFS URI if found, otherwise undefined.
 * @example
 * ```ts
 * import { extractIPFSUri } from "thirdweb/utils/bytecode/extractIPFS";
 * const bytecode = "0x363d3d373d3d3d363d30545af43d82803e903d91601857fd5bf3";
 * const ipfsHash = extractIPFSUri(bytecode);
 * console.log(ipfsHash);
 * ```
 * @utils
 */
export function extractIPFSUri(bytecode: string): string | undefined {
  const numericBytecode = hexToBytes(ensureBytecodePrefix(bytecode));

  const cborLength =
    // @ts-expect-error - TS doesn't like this, but it's fine
    numericBytecode[numericBytecode.length - 2] * 0x100 +
    // @ts-expect-error - TS doesn't like this, but it's fine
    numericBytecode[numericBytecode.length - 1];
  const cborStart = numericBytecode.length - 2 - cborLength;
  // if the cborStart is invalid, return undefined. This also guards against
  // bytecode shorter than the 2-byte length suffix (which makes cborLength NaN)
  // and against an empty CBOR region (cborLength === 0), both of which would
  // otherwise reach `decode` and throw instead of returning undefined.
  if (!(cborStart >= 0 && cborStart < numericBytecode.length - 2)) {
    return undefined;
  }
  const bytecodeBuffer = numericBytecode.slice(cborStart, -2);

  const cborData = decode(bytecodeBuffer);
  if ("ipfs" in cborData) {
    return `ipfs://${base58Encode(cborData.ipfs)}`;
  }

  return undefined;
}
