// src/planets/hsi-website/CampusLights.jsx
// The 17 partner campuses: a light at each, taller for the Regional Hubs,
// in the colour of its kind. A click on one sends a pulse down its arc to
// CSUN and names it in the tag; the pointer on one names it too.
import Beacon from "./Beacon";
import { CAMPUSES } from "./campuses";
import {
  CAMPUS_BASE_RADIUS,
  CAMPUS_BEAM_RADIUS,
  CAMPUS_HEAD_RADIUS,
  CAMPUS_HEIGHT,
  CAMPUS_HIT_RADIUS,
  KIND_COLORS,
} from "./tuning";

/**
 * @param {Object} props.network - the map's state
 * @param {Function} props.onPick - called with a campus when it is clicked
 * @param {Function} props.onHover - called with a campus the pointer is on, or null
 */
export default function CampusLights({ network, onPick, onHover }) {
  return CAMPUSES.map((campus, index) => (
    <Beacon
      key={campus.name}
      x={campus.x}
      z={campus.z}
      height={CAMPUS_HEIGHT[campus.kind]}
      beamRadius={CAMPUS_BEAM_RADIUS}
      headRadius={CAMPUS_HEAD_RADIUS}
      baseRadius={CAMPUS_BASE_RADIUS}
      hitRadius={CAMPUS_HIT_RADIUS}
      colors={KIND_COLORS[campus.kind]}
      network={network}
      flareAt={() => network.flareAt[index]}
      flarePower={() => network.flarePower[index]}
      onPick={() => {
        network.pick(index);
        onPick?.(campus);
      }}
      onHover={(on) => onHover?.(on ? campus : null)}
    />
  ));
}
