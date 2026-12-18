import type { Pokemon, PokemonSpecies } from "../types/pokemon";

/**
 * PokéAPI v2 (https://pokeapi.co/v2): no key, no rate limit, CORS open to any site.
 * Fair use: "Locally cache resources whenever you request them" (see pokemonCache)
 */
export const POKEAPI_URL = "https://pokeapi.co/api/v2";

/** The name or ID matches no Pokémon */
export class PokemonNotFoundError extends Error {
  constructor(query: string) {
    super(`Pokémon not found: ${query}`);
    this.name = "PokemonNotFoundError";
  }
}

/**
 * Turns what the user typed into the API's name format, or "" when it cannot be one:
 * "  Pikachu " → "pikachu", "#25" → "25", "Mr. Mime" → "mr-mime", "Farfetch'd" → "farfetchd".
 * Only [a-z0-9-] is ever sent: PokéAPI answers 403 to paths with . , * % ; : ' ! @ + [
 */
export const normalizeQuery = (query: string): string => {
  const slug = query
    .trim()
    .toLowerCase()
    .replace(/^#/, "")
    .replace(/[.'’]/g, "")
    .replace(/\s+/g, "-");
  return /^[a-z0-9-]+$/.test(slug) ? slug : "";
};

/**
 * Pokémon already fetched, by every name they were searched with, their name and their ID.
 * Only the fields the app shows are kept: a full answer is 200-450 KB (mostly the move list)
 */
const pokemonCache = new Map<string, Pokemon>();

/** Empties the cache (tests start from a clean state) */
export const clearPokemonCache = (): void => pokemonCache.clear();

/** The fields of an API answer that the app uses, or undefined when it is not a Pokémon */
const toPokemon = (data: Partial<Pokemon>): Pokemon | undefined => {
  if (
    typeof data.id !== "number" ||
    typeof data.name !== "string" ||
    !Array.isArray(data.stats) ||
    !Array.isArray(data.types)
  ) {
    return undefined;
  }
  return {
    id: data.id,
    name: data.name,
    height: data.height ?? 0,
    weight: data.weight ?? 0,
    sprites: {
      front_default: data.sprites?.front_default ?? null,
      other: {
        "official-artwork": {
          front_default:
            data.sprites?.other?.["official-artwork"]?.front_default ?? null,
        },
      },
    },
    stats: data.stats.map(({ base_stat, stat }) => ({
      base_stat,
      stat: { name: stat.name },
    })),
    types: data.types.map(({ slot, type }) => ({
      slot,
      type: { name: type.name },
    })),
  };
};

/** GET one resource; undefined on a 404, an Error on any other failure */
const getJson = async <T>(
  path: string,
  signal?: AbortSignal,
): Promise<T | undefined> => {
  const response = await fetch(`${POKEAPI_URL}/${path}`, { signal });
  if (response.status === 404) return undefined;
  if (!response.ok) throw new Error(`Request failed (${response.status})`);
  return (await response.json()) as T;
};

/**
 * Pokémon with several forms have no /pokemon/{species} entry ("giratina" is 404, only
 * "giratina-altered" exists): the species names its default form
 */
const defaultFormName = async (
  slug: string,
  signal?: AbortSignal,
): Promise<string | undefined> => {
  const species = await getJson<PokemonSpecies>(
    `pokemon-species/${slug}`,
    signal,
  );
  const form = species?.varieties.find(({ is_default }) => is_default)?.pokemon
    .name;
  return form && form !== slug ? form : undefined;
};

/**
 * Fetches one Pokémon by name or ID (cached after the first time)
 * @throws {PokemonNotFoundError} when the name or ID matches no Pokémon
 * @throws {Error} when the request fails (no connection, server error) or is aborted
 */
export const fetchPokemon = async (
  query: string,
  signal?: AbortSignal,
): Promise<Pokemon> => {
  const slug = normalizeQuery(query);
  // Nothing to look up: never send "", "." or "../" to the API (it would list every Pokémon)
  if (!slug) throw new PokemonNotFoundError(query);

  const cached = pokemonCache.get(slug);
  if (cached) return cached;

  let data = await getJson<Partial<Pokemon>>(`pokemon/${slug}`, signal);
  if (!data) {
    const form = await defaultFormName(slug, signal);
    if (form) data = await getJson<Partial<Pokemon>>(`pokemon/${form}`, signal);
  }
  const pokemon = data && toPokemon(data);
  if (!pokemon) throw new PokemonNotFoundError(query);

  for (const key of [slug, pokemon.name, String(pokemon.id)]) {
    pokemonCache.set(key, pokemon);
  }
  return pokemon;
};
