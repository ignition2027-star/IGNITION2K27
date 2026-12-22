import { create } from "zustand";
import { initial, type Model } from "../data/demo";
import { mock } from "../services";
export const useFest = create<{
  m: Model;
  update: (patch: Partial<Model>) => void;
}>((set, get) => ({
  m: initial,
  update: (patch) => {
    const m = { ...get().m, ...patch };
    set({ m });
    try {
      mock.save(m);
    } catch {
      alert("Browser storage unavailable or full. Changes are temporary.");
    }
  },
}));
