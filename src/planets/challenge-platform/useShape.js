// src/planets/challenge-platform/useShape.js
import { useEffect, useMemo } from "react";

import { disposeShape } from "./partShapes";

/**
 * A shape from partShapes.js, built once and thrown away when the thing
 * drawing it goes.
 *
 * @param {Function} build - one of the shape builders
 * @param {*} which - what it is given: a socket's or a port's number
 */
export function useShape(build, which) {
  const shape = useMemo(() => build(which), [build, which]);
  useEffect(() => () => disposeShape(shape), [shape]);
  return shape;
}
