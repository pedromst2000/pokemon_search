import { vi } from "vitest";
import charizard from "./fixtures/charizard.json";
import giratinaAltered from "./fixtures/giratina-altered.json";
import giratinaSpecies from "./fixtures/giratina-species.json";
import pikachu from "./fixtures/pikachu.json";

/** Real answers of PokéAPI (trimmed to the fields the app uses), by path */
const RESOURCES: Record<string, unknown> = {
  "pokemon/pikachu": pikachu,
  "pokemon/25": pikachu,
  "pokemon/charizard": charizard,
  "pokemon/6": charizard,
  // "giratina" has no /pokemon entry: only its forms do
  "pokemon/giratina-altered": giratinaAltered,
  "pokemon/487": giratinaAltered,
  "pokemon-species/giratina": giratinaSpecies,
};

/** Replaces fetch with a fake PokéAPI: known resources answer 200, anything else 404 */
export const mockPokeApi = () => {
  const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
    const path = new URL(String(input)).pathname.replace(/^\/api\/v2\//, "");
    const resource = RESOURCES[path.replace(/\/$/, "")];
    return resource
      ? Response.json(resource)
      : Response.json({ status: 404, message: "Not Found" }, { status: 404 });
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
};
