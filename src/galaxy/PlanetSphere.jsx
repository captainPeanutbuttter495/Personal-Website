// src/galaxy/PlanetSphere.jsx
import { Billboard, Text } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, useState } from "react";
import * as THREE from "three";

import {
  BILLBOARD_LOCK_X,
  BILLBOARD_LOCK_Y,
  BILLBOARD_LOCK_Z,
  LABEL_MAX_WIDTH,
  LABEL_OUTLINE_OPACITY,
  LABEL_OUTLINE_WIDTH,
  PARTICLE_BRIGHTNESS,
} from "./tuning";
import { createStarTexture } from "../shared/starTexture";
import BlackHoleBody from "./BlackHoleBody";
import CodePlanetBody from "./CodePlanetBody";
import KaleidoscopePlanetBody from "./KaleidoscopePlanetBody";
import PetalPlanetBody from "./PetalPlanetBody";

/** The usual planet: a ball of glowing particles, slowly turning. */
function ParticleBall({ color, radius, particleCount, handlers }) {
  const ref = useRef();
  const matRef = useRef();
  const tex = useMemo(() => createStarTexture(), []);

  const baseColor = useMemo(() => {
    return new THREE.Color(color).multiplyScalar(PARTICLE_BRIGHTNESS);
  }, [color]);

  const { geometry, material } = useMemo(() => {
    const p = new Float32Array(particleCount * 3);
    const c = new Float32Array(particleCount * 3);
    const s = new Float32Array(particleCount);
    const ph = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      const y = 1 - (i / (particleCount - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const t = i * 2.39996323;

      p[i * 3] = Math.cos(t) * r * radius;
      p[i * 3 + 1] = y * radius;
      p[i * 3 + 2] = Math.sin(t) * r * radius;

      c[i * 3] = baseColor.r;
      c[i * 3 + 1] = baseColor.g;
      c[i * 3 + 2] = baseColor.b;

      s[i] = 2.6 + Math.random() * 2.0;
      ph[i] = Math.random();
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(p, 3));
    geo.setAttribute("aColor", new THREE.BufferAttribute(c, 3));
    geo.setAttribute("aSize", new THREE.BufferAttribute(s, 1));
    geo.setAttribute("aPhase", new THREE.BufferAttribute(ph, 1));

    const mat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uTexture: { value: tex } },
      vertexShader: `
        attribute float aSize, aPhase;
        attribute vec3 aColor;
        uniform float uTime;
        varying vec3 vColor;
        void main(){
          vColor = aColor;
          vec4 mv = modelViewMatrix * vec4(position,1.0);
          float b = sin(uTime*1.1 + aPhase*6.283) * 0.3 + 1.0;
          gl_PointSize = aSize * b * (220.0 / -mv.z);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform sampler2D uTexture;
        varying vec3 vColor;
        void main(){
          vec4 t = texture2D(uTexture, gl_PointCoord);
          gl_FragColor = vec4(vColor * t.rgb, t.a);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    matRef.current = mat;
    return { geometry: geo, material: mat };
  }, [particleCount, radius, tex, baseColor]);

  useFrame(({ clock }) => {
    if (matRef.current) matRef.current.uniforms.uTime.value = clock.elapsedTime;
    if (ref.current) {
      ref.current.rotation.y = clock.elapsedTime * 0.09;
      ref.current.rotation.x = clock.elapsedTime * 0.03;
    }
  });

  return (
    <points ref={ref} geometry={geometry} material={material} {...handlers} />
  );
}

/**
 * One planet of the galaxy: its body, its name above it, and the hint shown
 * under the pointer. The body is a ball of particles unless the planet's
 * registry entry asks for another look.
 */
export default function PlanetSphere({
  planet,
  position,
  radius,
  particleCount,
  labelHeight,
  labelFontSize,
  onSelect,
  onOpen,
}) {
  const { label, color } = planet;
  const [hovered, setHovered] = useState(false);

  const handlers = {
    onClick: (e) => {
      e.stopPropagation();
      onSelect?.(planet);
    },
    onDoubleClick: (e) => {
      e.stopPropagation();
      onOpen?.(planet);
    },
    onPointerOver: (e) => {
      e.stopPropagation();
      setHovered(true);
      document.body.style.cursor = "pointer";
    },
    onPointerOut: () => {
      setHovered(false);
      document.body.style.cursor = "default";
    },
  };

  return (
    <group position={position}>
      <Billboard
        follow
        lockX={BILLBOARD_LOCK_X}
        lockY={BILLBOARD_LOCK_Y}
        lockZ={BILLBOARD_LOCK_Z}
        position={[0, labelHeight, 0]}
      >
        <Text
          fontSize={labelFontSize}
          color={color}
          anchorX="center"
          anchorY="middle"
          letterSpacing={0.05}
          maxWidth={LABEL_MAX_WIDTH}
          outlineWidth={LABEL_OUTLINE_WIDTH}
          outlineOpacity={LABEL_OUTLINE_OPACITY}
          outlineColor="black"
          renderOrder={10} // drawn after the pulsar jet so the name stays readable
        >
          {label}
        </Text>
      </Billboard>

      {hovered && (
        <Billboard follow position={[0, labelHeight + labelFontSize + 1.5, 0]}>
          <Text
            fontSize={labelFontSize * 0.7}
            color="#ffcc00"
            anchorX="center"
            anchorY="middle"
            outlineWidth={0.02}
            outlineColor="black"
          >
            double-click to open
          </Text>
        </Billboard>
      )}

      {planet.look === "black-hole" ? (
        <BlackHoleBody color={color} handlers={handlers} />
      ) : planet.look === "matrix" ? (
        <CodePlanetBody color={color} radius={radius} handlers={handlers} />
      ) : planet.look === "sakura" ? (
        <PetalPlanetBody color={color} radius={radius} handlers={handlers} />
      ) : planet.look === "kaleidoscope" ? (
        <KaleidoscopePlanetBody radius={radius} handlers={handlers} />
      ) : (
        <ParticleBall
          color={color}
          radius={radius}
          particleCount={particleCount}
          handlers={handlers}
        />
      )}
    </group>
  );
}
