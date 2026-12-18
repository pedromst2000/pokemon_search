/** The six base stats, in the order the stats table shows them */
export const STAT_NAMES = [
  "hp",
  "attack",
  "defense",
  "special-attack",
  "special-defense",
  "speed",
] as const;

export type StatName = (typeof STAT_NAMES)[number];

/**
 * The fields of a Pokémon that the app uses, as the API returns them
 * @param height: in decimetres
 * @param weight: in hectograms
 */
export type Pokemon = {
  id: number;
  name: string;
  height: number;
  weight: number;
  sprites: {
    front_default: string | null;
    other?: {
      "official-artwork"?: { front_default: string | null };
    };
  };
  stats: {
    base_stat: number;
    stat: { name: string };
  }[];
  types: {
    slot: number;
    type: { name: string };
  }[];
};

/** The part of /pokemon-species that says which Pokémon is a species' default form */
export type PokemonSpecies = {
  name: string;
  varieties: {
    is_default: boolean;
    pokemon: { name: string; url: string };
  }[];
};

/** What the search shows: nothing yet, a spinner, a Pokémon or an error message */
export type SearchState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; pokemon: Pokemon }
  | { status: "error"; message: string };
