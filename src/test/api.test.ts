import { describe, expect, it, vi } from "vitest";
import {
  fetchPokemon,
  normalizeQuery,
  POKEAPI_URL,
  PokemonNotFoundError,
} from "../api/pokemon";
import { mockPokeApi } from "./mockFetch";

describe("normalizeQuery", () => {
  it.each([
    ["Pikachu", "pikachu"],
    ["  pikachu  ", "pikachu"],
    ["25", "25"],
    ["#25", "25"],
    ["Mr. Mime", "mr-mime"],
    ["Farfetch'd", "farfetchd"],
    ["tapu   koko", "tapu-koko"],
  ])("%j → %j", (query, slug) => {
    expect(normalizeQuery(query)).toBe(slug);
  });

  it.each(["", "   ", ".", "..", "../", "pika/chu", "?id=1"])(
    "rejects %j",
    (query) => {
      expect(normalizeQuery(query)).toBe("");
    },
  );
});

describe("fetchPokemon", () => {
  it("returns the Pokémon for a name", async () => {
    const fetchMock = mockPokeApi();
    const pokemon = await fetchPokemon("  PIKACHU ");
    expect(pokemon.name).toBe("pikachu");
    expect(fetchMock).toHaveBeenCalledWith(`${POKEAPI_URL}/pokemon/pikachu`, {
      signal: undefined,
    });
  });

  it("returns the Pokémon for an ID", async () => {
    mockPokeApi();
    await expect(fetchPokemon("6")).resolves.toMatchObject({
      name: "charizard",
    });
  });

  it("keeps only the fields the app uses, official artwork included", async () => {
    mockPokeApi();
    const pokemon = await fetchPokemon("pikachu");
    expect(Object.keys(pokemon).sort()).toEqual(
      ["height", "id", "name", "sprites", "stats", "types", "weight"].sort(),
    );
    expect(pokemon.sprites.other?.["official-artwork"]?.front_default).toMatch(
      /official-artwork\/25\.png$/,
    );
  });

  it("finds a Pokémon with several forms by its species name (giratina → giratina-altered)", async () => {
    const fetchMock = mockPokeApi();
    const pokemon = await fetchPokemon("Giratina");
    expect(pokemon.name).toBe("giratina-altered");
    expect(fetchMock.mock.calls.map(([url]) => String(url))).toEqual([
      `${POKEAPI_URL}/pokemon/giratina`,
      `${POKEAPI_URL}/pokemon-species/giratina`,
      `${POKEAPI_URL}/pokemon/giratina-altered`,
    ]);
  });

  it("asks the API only once per Pokémon, whether searched by name or ID", async () => {
    const fetchMock = mockPokeApi();
    const first = await fetchPokemon("pikachu");
    expect(await fetchPokemon("PIKACHU")).toBe(first);
    expect(await fetchPokemon("25")).toBe(first);
    expect(await fetchPokemon("#25")).toBe(first);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("does not cache a Pokémon that was not found", async () => {
    const fetchMock = mockPokeApi();
    await fetchPokemon("notapokemon").catch(() => undefined);
    await fetchPokemon("notapokemon").catch(() => undefined);
    // /pokemon then /pokemon-species, twice
    expect(fetchMock).toHaveBeenCalledTimes(4);
  });

  it("throws PokemonNotFoundError on a 404", async () => {
    mockPokeApi();
    await expect(fetchPokemon("notapokemon")).rejects.toBeInstanceOf(
      PokemonNotFoundError,
    );
  });

  it("never calls the API for a query that cannot be a Pokémon", async () => {
    const fetchMock = mockPokeApi();
    await expect(fetchPokemon(".")).rejects.toBeInstanceOf(
      PokemonNotFoundError,
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("throws a plain Error on a server error", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("oops", { status: 500 })),
    );
    const error = await fetchPokemon("pikachu").catch((e: unknown) => e);
    expect(error).toBeInstanceOf(Error);
    expect(error).not.toBeInstanceOf(PokemonNotFoundError);
  });

  it("treats a 200 answer that is not a Pokémon as not found", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json({ count: 1351, results: [] })),
    );
    await expect(fetchPokemon("pikachu")).rejects.toBeInstanceOf(
      PokemonNotFoundError,
    );
  });
});
