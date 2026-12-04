import { create } from "zustand";

import type { AddableBeer } from "./add/model";

type AddTargetStore = { beer: AddableBeer | null; open: (beer: AddableBeer) => void };

/** The beer the add sheet opens with: set by the beer's page, read by the sheet, which the router cannot hand it as a parameter without the whole beer in the address. */
export const useAddTarget = create<AddTargetStore>((set) => ({ beer: null, open: (beer) => set({ beer }) }));
