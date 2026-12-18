import type { FC } from "react";
import { FALLBACK_TYPE_COLOR, TYPE_COLORS } from "../data/typeColors";

type TypeBadgeProps = {
  type: string;
};

/** A Pokémon type ("FIRE", "FLYING", …) in the colour of that type */
const TypeBadge: FC<TypeBadgeProps> = ({ type }) => (
  <span
    className={`type ${type}`}
    style={{ backgroundColor: TYPE_COLORS[type] ?? FALLBACK_TYPE_COLOR }}
  >
    {type.toUpperCase()}
  </span>
);

export default TypeBadge;
