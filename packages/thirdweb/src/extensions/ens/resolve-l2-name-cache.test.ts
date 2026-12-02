import { beforeEach, describe, expect, it, vi } from "vitest";
import { base } from "../../chains/chain-definitions/base.js";
import { baseSepolia } from "../../chains/chain-definitions/base-sepolia.js";
import { createThirdwebClient } from "../../client/client.js";
import {
  BASE_SEPOLIA_BASENAME_RESOLVER_ADDRESS,
  BASENAME_RESOLVER_ADDRESS,
} from "./constants.js";
import { resolveL2Name } from "./resolve-l2-name.js";

const { nameMock } = vi.hoisted(() => ({ nameMock: vi.fn() }));
vi.mock("./__generated__/L2Resolver/read/name.js", () => ({
  name: nameMock,
}));

const client = createThirdwebClient({ clientId: "test" });
const address = "0x653Ff253b0c7C1cc52f484e891b71f9f1F010Bfb";

describe("resolveL2Name cache", () => {
  beforeEach(() => {
    nameMock.mockReset();
  });

  it("does not share cached names between resolver chains", async () => {
    nameMock.mockImplementation(async ({ contract }) =>
      contract.chain.id === base.id
        ? "mainnet.base.eth"
        : "testnet.basetest.eth",
    );

    const onBase = await resolveL2Name({
      address,
      client,
      resolverAddress: BASENAME_RESOLVER_ADDRESS,
      resolverChain: base,
    });
    const onBaseSepolia = await resolveL2Name({
      address,
      client,
      resolverAddress: BASE_SEPOLIA_BASENAME_RESOLVER_ADDRESS,
      resolverChain: baseSepolia,
    });

    expect(onBase).toBe("mainnet.base.eth");
    expect(onBaseSepolia).toBe("testnet.basetest.eth");
    expect(nameMock).toHaveBeenCalledTimes(2);
  });
});
