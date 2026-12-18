import type { FC } from "react";
import PokemonDisplay from "./components/PokemonDisplay";
import SearchForm from "./components/SearchForm";
import StatsTable from "./components/StatsTable";
import { usePokemonSearch } from "./hooks/usePokemonSearch";

const App: FC = () => {
  const { state, search } = usePokemonSearch();
  const pokemon = state.status === "success" ? state.pokemon : undefined;

  return (
    <main className="container">
      <h1 className="poke-title">Pokémon Search App</h1>
      <div id="container">
        <SearchForm onSearch={search} />
        <div className="output">
          <PokemonDisplay state={state} />
          <StatsTable pokemon={pokemon} />
        </div>
      </div>
    </main>
  );
};

export default App;
