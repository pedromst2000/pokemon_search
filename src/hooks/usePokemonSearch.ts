import { useCallback, useEffect, useRef, useState } from "react";
import { fetchPokemon, PokemonNotFoundError } from "../api/pokemon";
import type { SearchState } from "../types/pokemon";

export const NOT_FOUND_MESSAGE = "Pokémon not found";
export const REQUEST_FAILED_MESSAGE =
  "Something went wrong. Check your connection and try again.";

/**
 * Searches one Pokémon at a time: a new search cancels the one still running, so a slow
 * answer can never replace a newer result
 */
export const usePokemonSearch = (): {
  state: SearchState;
  search: (query: string) => Promise<void>;
} => {
  const [state, setState] = useState<SearchState>({ status: "idle" });
  const controllerRef = useRef<AbortController | null>(null);

  // Leaving the page cancels the request still running
  useEffect(() => () => controllerRef.current?.abort(), []);

  const search = useCallback(async (query: string) => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;

    setState({ status: "loading" });
    try {
      const pokemon = await fetchPokemon(query, controller.signal);
      setState({ status: "success", pokemon });
    } catch (error) {
      // Replaced by a newer search: that one updates the state
      if (controller.signal.aborted) return;
      setState({
        status: "error",
        message:
          error instanceof PokemonNotFoundError
            ? NOT_FOUND_MESSAGE
            : REQUEST_FAILED_MESSAGE,
      });
    }
  }, []);

  return { state, search };
};
