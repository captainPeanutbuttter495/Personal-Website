// src/planets/pokeshop/sprites/smallBirds.js
// The two kinds of small bird that fly in flocks. Each has two frames, its
// wings up and its wings down. Drawn facing left.

// Flitwing: a round, sandy little bird.
export const flitwing = {
  frames: [
    [
      "...w.w..",
      "..ww.ww.",
      ".kkwwwk.",
      "ykbbbbk.",
      ".kBbbbkk",
      ".kBBbbk.",
      "..kkkk..",
      "........",
    ],
    [
      "........",
      "........",
      ".kkkkk..",
      "ykbbbbk.",
      ".kBwwwkk",
      ".kBwwwk.",
      "..kwwk..",
      "...ww...",
    ],
  ],
  palette: {
    k: "#1A1420",
    b: "#E0A45A",
    B: "#F6D9A0",
    w: "#A8683A",
    y: "#FFCF4A",
  },
};

// Reedtail: a slim blue bird with a forked tail.
export const reedtail = {
  frames: [
    [
      "..w.....",
      "..ww....",
      "..www..k",
      "kbbbbbk.",
      ".Bbbbbbk",
      "..kkkk.k",
      "........",
      "........",
    ],
    [
      "........",
      "........",
      ".......k",
      "kbbbbbk.",
      ".Bbwwbbk",
      "..kwwk.k",
      "...ww...",
      "...w....",
    ],
  ],
  palette: {
    k: "#0E1322",
    b: "#3D5A9A",
    B: "#DFE9FF",
    w: "#263A6A",
  },
};
