"use client";

import { useCallback, useEffect, useState } from "react";
import { createPublicClient, http, type Address } from "viem";
import { chain } from "./config";
import { readTable, type Table } from "./read";

export const browserClient = createPublicClient({ chain, transport: http() });

/** The table as the network currently sees it. `refresh` after anything you do to it. */
export function useTable(address: Address | undefined) {
  const [table, setTable] = useState<Table>();
  const [missing, setMissing] = useState(false);

  const refresh = useCallback(async () => {
    if (!address) return;
    try {
      setTable(await readTable(browserClient, address));
      setMissing(false);
    } catch {
      setMissing(true);
    }
  }, [address]);

  useEffect(() => {
    if (!address) return;
    const first = setTimeout(refresh, 0);
    const timer = setInterval(refresh, 5000);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [address, refresh]);

  return { table: table?.address === address ? table : undefined, missing, refresh };
}
