// src/planets/smart-textile/layers.js

/**
 * The layer for things the pond must not mirror: what lies flat on the water
 * (koi, floating petals, ripples), which would be drawn twice over, and the
 * hints. The page's camera sees this layer; the pond's mirror does not.
 */
export const UNMIRRORED = 1;
