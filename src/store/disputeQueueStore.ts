import { create } from "zustand";

interface DisputeQueueState {
  /** Count of open disputes, shown as the sidebar "Disputes" badge. Seeded
   *  from the first queue fetch, bumped on `dispute:created`, decremented when
   *  the admin resolves one. */
  openCount: number;
  setOpenCount: (n: number) => void;
  bumpOpenCount: () => void;
  decrementOpenCount: () => void;
}

export const useDisputeQueueStore = create<DisputeQueueState>((set) => ({
  openCount: 0,
  setOpenCount: (openCount) => set({ openCount }),
  bumpOpenCount: () => set((s) => ({ openCount: s.openCount + 1 })),
  decrementOpenCount: () =>
    set((s) => ({ openCount: Math.max(0, s.openCount - 1) })),
}));
