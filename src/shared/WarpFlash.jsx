// src/shared/WarpFlash.jsx
import "./WarpFlash.css";

/**
 * The full-screen flash of a warp jump, tinted with the planet's colour.
 *
 * @param {"in"|"out"} props.mode - "in" builds up and holds, "out" clears
 * @param {string} props.color    - the planet's colour
 * @param {number} props.delay    - seconds before the fade starts
 * @param {number} props.duration - seconds the fade takes
 * @param {Function} props.onDone - called when the fade has finished
 */
export default function WarpFlash({
  mode,
  color,
  delay = 0,
  duration,
  onDone,
}) {
  return (
    <div
      className={`warp-flash warp-flash-${mode}`}
      style={{
        "--warp-color": color,
        animationDelay: `${delay}s`,
        animationDuration: `${duration}s`,
      }}
      onAnimationEnd={onDone}
    />
  );
}
