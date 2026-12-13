// src/planets/pokeshop/sprites/glowmoth.js
// Glowmoth: a fat pale moth with lit spots on its wings. The rare one. It
// does not walk, so its two frames are its wings up and its wings down.
const UP = [
  "................",
  ".kk..........kk.",
  "kwwk..a..a..kwwk",
  "kwwwk..a.a.kwwwk",
  "kwowwk.kkk.kwwok",
  "kwoowwkbbbkwwook",
  ".kwwwwkebekwwwwk",
  "..kWWwkbbbkwWWk.",
  "...kkWkbbbkWkk..",
  ".....kkbbbkk....",
  "......kbbbk.....",
  "......kbbbk.....",
  ".......kbk......",
  "........k.......",
  "................",
  "................",
];

const DOWN = [
  "................",
  "................",
  "......a..a......",
  ".......a.a......",
  ".......kkk......",
  "..kkkkkbbbkkkkk.",
  ".kwwwwkebekwwwwk",
  "kwowwwkbbbkwwwok",
  "kwoowWkbbbkWwook",
  "kwwwWWkbbbkWWwwk",
  ".kWWWkkbbbkkWWWk",
  "..kkk.kbbbk.kkk.",
  ".......kbk......",
  "........k.......",
  "................",
  "................",
];

export const glowmoth = {
  frames: [UP, DOWN, UP],
  lit: "oe",
  palette: {
    k: "#221C35",
    w: "#DCD6F2",
    W: "#A9A0D0",
    o: "#9DFFF0",
    b: "#F4EFE0",
    a: "#F4EFE0",
    e: "#FFD76A",
  },
};
