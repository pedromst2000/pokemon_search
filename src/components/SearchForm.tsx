import { useState, type FC, type FormEvent } from "react";

type SearchFormProps = {
  onSearch: (query: string) => void;
};

/** "Search for Pokémon Name or ID" field and its button */
const SearchForm: FC<SearchFormProps> = ({ onSearch }) => {
  const [query, setQuery] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (query.trim()) onSearch(query);
  };

  return (
    <form role="search" id="search-form" onSubmit={handleSubmit}>
      <div className="label-form-container">
        <label htmlFor="search-input">Search for Pokémon Name or ID:</label>
      </div>
      <div className="search-form-container">
        <input
          type="text"
          name="pokemon"
          id="search-input"
          autoComplete="off"
          required
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <button type="submit" id="search-button">
          Search
        </button>
      </div>
    </form>
  );
};

export default SearchForm;
