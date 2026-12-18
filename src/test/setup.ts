import "@testing-library/jest-dom/vitest";
import { afterEach, vi } from "vitest";
import { cleanup } from "@testing-library/react";
import { clearPokemonCache } from "../api/pokemon";

afterEach(() => {
  cleanup();
  clearPokemonCache();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
