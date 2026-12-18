import type { FC } from "react";
import type { Pokemon, StatName } from "../types/pokemon";
import { statValue } from "../utils/format";

type StatsTableProps = {
  /** Empty cells until a Pokémon is found */
  pokemon?: Pokemon;
};

const STAT_ROWS: { name: StatName; label: string }[] = [
  { name: "hp", label: "HP" },
  { name: "attack", label: "Attack" },
  { name: "defense", label: "Defense" },
  { name: "special-attack", label: "Special Attack" },
  { name: "special-defense", label: "Special Defense" },
  { name: "speed", label: "Speed" },
];

/** Base stats table: HP, Attack, Defense, Special Attack, Special Defense, Speed */
const StatsTable: FC<StatsTableProps> = ({ pokemon }) => (
  <div className="bottom-container">
    <table>
      <thead>
        <tr>
          <th scope="col">Base</th>
          <th scope="col">Stats</th>
        </tr>
      </thead>
      <tbody>
        {STAT_ROWS.map(({ name, label }) => (
          <tr key={name}>
            <td>{label}</td>
            <td id={name}>{statValue(pokemon, name)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export default StatsTable;
