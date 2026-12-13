// src/planets/pokeshop/MeadowOverlay.jsx
// What is laid over the meadow, outside the canvas: a line along the foot of
// the page saying what can be clicked. It fades by itself (meadow.css).
export default function MeadowOverlay() {
  return (
    <div className="meadow-hints" aria-hidden="true">
      <span>click the tall grass</span>
      <span>click the ground to throw a berry</span>
      <span>click the bell on the hill</span>
    </div>
  );
}
