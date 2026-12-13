// src/planets/about-me/Sea.jsx
// The sea: three.js's Water, which mirrors the sky, the island and the
// planets, broken up by the waves. It is near black under the night sky,
// with the moon's glitter on it.
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { Water } from "three/examples/jsm/objects/Water.js";

import { MOON_DIRECTION } from "./skyDirection";
import {
  CLICK_SLOP,
  MIRROR_SIZE,
  MIRROR_SIZE_LOW,
  MOON_GLITTER_COLOR,
  WATER_COLOR,
  WAVE_DISTORTION,
  WAVE_SIZE,
  WAVE_SPEED,
} from "./tuning";

// Reaches out to the horizon in every direction.
const SEA_SIZE = 10000;
const LYING_FLAT = [-Math.PI / 2, 0, 0];

/**
 * @param {boolean} props.low - draw a smaller mirror (small screen, slow machine)
 * @param {boolean} props.still - no moving waves (reduced motion)
 * @param {Function} props.onClick - called with the point of the sea clicked
 */
export default function Sea({ low = false, still = false, onClick }) {
  const [normals, setNormals] = useState(null);

  // The waves' picture. The sea appears once it has loaded.
  useEffect(() => {
    let gone = false;
    let loaded = null;

    new THREE.TextureLoader().load(
      `${import.meta.env.BASE_URL}textures/waternormals.jpg`,
      (texture) => {
        if (gone) {
          texture.dispose();
          return;
        }
        texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
        loaded = texture;
        setNormals(texture);
      },
    );

    return () => {
      gone = true;
      loaded?.dispose();
    };
  }, []);

  const water = useMemo(() => {
    if (!normals) return null;
    const size = low ? MIRROR_SIZE_LOW : MIRROR_SIZE;

    const sea = new Water(new THREE.PlaneGeometry(SEA_SIZE, SEA_SIZE), {
      textureWidth: size,
      textureHeight: size,
      waterNormals: normals,
      // The glitter on the waves is the moon's.
      sunDirection: MOON_DIRECTION.clone(),
      sunColor: MOON_GLITTER_COLOR,
      waterColor: WATER_COLOR,
      distortionScale: WAVE_DISTORTION,
      fog: false,
    });
    sea.material.uniforms.size.value = WAVE_SIZE;
    return sea;
  }, [normals, low]);

  useEffect(
    () => () => {
      water?.geometry.dispose();
      water?.material.dispose();
    },
    [water],
  );

  useFrame((_, delta) => {
    if (!water || still) return;
    water.material.uniforms.time.value += Math.min(delta, 0.1) * WAVE_SPEED;
  });

  if (!water) return null;

  return (
    <primitive
      object={water}
      rotation={LYING_FLAT}
      onClick={(e) => {
        if (e.delta > CLICK_SLOP) return; // that was a drag of the camera
        onClick?.(e.point);
      }}
    />
  );
}
