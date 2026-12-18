import { describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../App";
import { mockPokeApi } from "./mockFetch";

const searchFor = async (query: string) => {
  const user = userEvent.setup();
  const input = screen.getByLabelText(/search for pokémon name or id/i);
  await user.clear(input);
  await user.type(input, query);
  await user.click(screen.getByRole("button", { name: /search/i }));
};

const statCell = (label: string) =>
  within(screen.getByRole("row", { name: new RegExp(`^${label}\\b`, "i") }))
    .getAllByRole("cell")
    .at(1);

describe("App", () => {
  it("shows a hint before the first search", () => {
    render(<App />);
    expect(screen.getByText("Pokémon to display")).toBeInTheDocument();
    expect(statCell("HP")).toBeEmptyDOMElement();
  });

  it("shows a Pokémon's name, ID, size, sprite, type and stats", async () => {
    mockPokeApi();
    render(<App />);
    await searchFor("Pikachu");

    expect(await screen.findByText("PIKACHU")).toBeInTheDocument();
    expect(screen.getByText("#25")).toBeInTheDocument();
    expect(screen.getByText("6 kg")).toBeInTheDocument();
    expect(screen.getByText("0.4 m")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "pikachu" })).toHaveAttribute(
      "src",
      expect.stringContaining("/official-artwork/25.png"),
    );
    expect(screen.getByText("ELECTRIC")).toBeInTheDocument();
    expect(statCell("HP")).toHaveTextContent("35");
    expect(statCell("Attack")).toHaveTextContent("55");
    expect(statCell("Special Attack")).toHaveTextContent("50");
    expect(statCell("Speed")).toHaveTextContent("90");
    expect(screen.queryByText("Pokémon to display")).not.toBeInTheDocument();
  });

  it("shows both types of a dual-type Pokémon, searched by ID", async () => {
    mockPokeApi();
    render(<App />);
    await searchFor("6");

    expect(await screen.findByText("CHARIZARD")).toBeInTheDocument();
    expect(screen.getByText("FIRE")).toHaveStyle({
      backgroundColor: "#EE8130",
    });
    expect(screen.getByText("FLYING")).toBeInTheDocument();
  });

  it("finds a Pokémon that only exists as forms (Giratina)", async () => {
    mockPokeApi();
    render(<App />);
    await searchFor("giratina");

    expect(await screen.findByText("GIRATINA-ALTERED")).toBeInTheDocument();
    expect(screen.getByText("#487")).toBeInTheDocument();
    expect(screen.getByText("GHOST")).toBeInTheDocument();
  });

  it("says when a Pokémon is not found and clears the last one", async () => {
    mockPokeApi();
    render(<App />);
    await searchFor("pikachu");
    await screen.findByText("PIKACHU");

    await searchFor("notapokemon");
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Pokémon not found",
    );
    expect(screen.queryByText("PIKACHU")).not.toBeInTheDocument();
    expect(statCell("HP")).toBeEmptyDOMElement();
  });

  it("does not crash on input that is not a name (it used to list every Pokémon)", async () => {
    const fetchMock = mockPokeApi();
    render(<App />);
    await searchFor(".");

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Pokémon not found",
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("tells a network failure apart from a missing Pokémon", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new TypeError("Failed to fetch");
      }),
    );
    render(<App />);
    await searchFor("pikachu");

    expect(await screen.findByRole("alert")).toHaveTextContent(
      /check your connection/i,
    );
  });

  it("shows a spinner while the request is running", async () => {
    let answer: (response: Response) => void = () => {};
    vi.stubGlobal(
      "fetch",
      vi.fn(() => new Promise<Response>((resolve) => (answer = resolve))),
    );
    render(<App />);
    await searchFor("pikachu");

    expect(
      screen.getByRole("status", { name: /loading pokémon/i }),
    ).toBeInTheDocument();
    const { default: pikachu } = await import("./fixtures/pikachu.json");
    answer(Response.json(pikachu));
    expect(await screen.findByText("PIKACHU")).toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("keeps the newest result when an older request answers last", async () => {
    const pending: ((response: Response) => void)[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(
        (_url: string, { signal }: RequestInit) =>
          new Promise<Response>((resolve, reject) => {
            pending.push(resolve);
            signal?.addEventListener("abort", () =>
              reject(new DOMException("Aborted", "AbortError")),
            );
          }),
      ),
    );
    const { default: charizard } = await import("./fixtures/charizard.json");
    const { default: pikachu } = await import("./fixtures/pikachu.json");
    render(<App />);

    await searchFor("charizard");
    await searchFor("pikachu");
    pending[1](Response.json(pikachu));
    expect(await screen.findByText("PIKACHU")).toBeInTheDocument();

    // The first request was cancelled: its late answer changes nothing
    pending[0](Response.json(charizard));
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(screen.queryByText("CHARIZARD")).not.toBeInTheDocument();
  });
});
