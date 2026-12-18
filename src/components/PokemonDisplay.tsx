import type { FC } from "react";
import type { SearchState } from "../types/pokemon";
import { formatHeight, formatWeight, pokemonImage } from "../utils/format";
import TypeBadge from "./TypeBadge";

type PokemonDisplayProps = {
  state: SearchState;
};

/** Top card: a hint before the first search, a spinner, an error or the Pokémon itself */
const PokemonDisplay: FC<PokemonDisplayProps> = ({ state }) => {
  const content = (() => {
    switch (state.status) {
      case "idle":
        return <p className="empty-text">Pokémon to display</p>;
      case "loading":
        return (
          <span className="loader" role="status" aria-label="Loading Pokémon" />
        );
      case "error":
        return (
          <p className="error-text" role="alert">
            {state.message}
          </p>
        );
      case "success": {
        const { pokemon } = state;
        const artwork = pokemonImage(pokemon);
        return (
          <>
            <div className="first-section">
              <div className="name-and-id">
                <span id="pokemon-name">{pokemon.name.toUpperCase()}</span>{" "}
                <span id="pokemon-id">#{pokemon.id}</span>
              </div>
              <div className="size">
                <span id="weight">
                  <b>Weight:</b> {formatWeight(pokemon.weight)}
                </span>{" "}
                <span id="height">
                  <b>Height:</b> {formatHeight(pokemon.height)}
                </span>
              </div>
            </div>
            {artwork && (
              <div id="sprite-container" className="sprite-container">
                <img
                  id="sprite"
                  src={artwork}
                  alt={pokemon.name}
                  width={160}
                  height={160}
                />
              </div>
            )}
            <div id="types">
              {pokemon.types.map(({ slot, type }) => (
                <TypeBadge key={slot} type={type.name} />
              ))}
            </div>
          </>
        );
      }
    }
  })();

  return (
    <div
      className="top-container"
      aria-live="polite"
      aria-busy={state.status === "loading"}
    >
      <div className="top-content">{content}</div>
    </div>
  );
};

export default PokemonDisplay;
