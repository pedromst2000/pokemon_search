import type { Pokemon, StatName } from "../types/pokemon";

/** The API gives weight in hectograms: 60 → "6 kg" */
export const formatWeight = (hectograms: number): string =>
  `${hectograms / 10} kg`;

/** The API gives height in decimetres: 4 → "0.4 m" */
export const formatHeight = (decimetres: number): string =>
  `${decimetres / 10} m`;

/** The official artwork, or the small game sprite when a Pokémon has no artwork */
export const pokemonImage = (pokemon: Pokemon): string | null =>
  pokemon.sprites.other?.["official-artwork"]?.front_default ??
  pokemon.sprites.front_default;

/** A base stat looked up by name (not by its position in the list) */
export const statValue = (
  pokemon: Pokemon | undefined,
  name: StatName,
): number | undefined =>
  pokemon?.stats.find(({ stat }) => stat.name === name)?.base_stat;
