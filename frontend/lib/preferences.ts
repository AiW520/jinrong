"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export const usePreferences = create(
  persist<{
    colors: "cn" | "global";
    setColors: (value: "cn" | "global") => void;
  }>((set) => ({ colors: "cn", setColors: (colors) => set({ colors }) }), {
    name: "market-radar-preferences",
  }),
);
