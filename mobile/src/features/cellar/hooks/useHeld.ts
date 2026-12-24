import { queryOptions, useQuery } from "@tanstack/react-query";

import { readHeld } from "../api";

export const heldQuery = (beerId: string) => queryOptions({ queryKey: ["cellar", "held", beerId], queryFn: () => readHeld(beerId) });

/** Never an error state of the page: what is held only decorates the action, so a read that failed leaves it out. */
export const useHeld = (beerId: string, enabled: boolean) => useQuery({ ...heldQuery(beerId), enabled });
