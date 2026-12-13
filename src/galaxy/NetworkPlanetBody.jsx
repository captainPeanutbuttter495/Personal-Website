// src/galaxy/NetworkPlanetBody.jsx
// A planet drawn as a network instead of a ball of particles: a dark ball
// wrapped in a web of lights, each joined to its nearest neighbours, with
// pulses running along the links, and a glow of the planet's own colour
// round its edge. Used for the planet whose page is the HSI Equity
// Innovation Hub's national network.
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { createStarTexture } from "../shared/starTexture";
import { prefersReducedMotion } from "../shared/warp";
import {
  NETWORK_PLANET_BALL_COLOR,
  NETWORK_PLANET_COLORS,
  NETWORK_PLANET_HALO_BRIGHTNESS,
  NETWORK_PLANET_HALO_REACH,
  NETWORK_PLANET_LINK_GLOW,
  NETWORK_PLANET_LINK_POINTS,
  NETWORK_PLANET_LINK_SIZE,
  NETWORK_PLANET_LINKS_EACH,
  NETWORK_PLANET_NODE_SIZE,
  NETWORK_PLANET_NODES,
  NETWORK_PLANET_PULSE_SPEED,
  NETWORK_PLANET_RIM,
  NETWORK_PLANET_TURN_SPEED,
  PARTICLE_BRIGHTNESS,
} from "./tuning";

const BALL_SHARE = 0.95; // the dark ball sits just inside the web

/** The lights, evenly spread over a ball one unit across. */
function placeNodes() {
  const nodes = [];
  for (let i = 0; i < NETWORK_PLANET_NODES; i++) {
    const y = 1 - (i / (NETWORK_PLANET_NODES - 1)) * 2;
    const ring = Math.sqrt(1 - y * y);
    const around = i * 2.39996323;
    nodes.push(new THREE.Vector3(Math.cos(around) * ring, y, Math.sin(around) * ring));
  }
  return nodes;
}

/** Each light joined to its nearest few, no pair twice: [[a, b], ...]. */
function joinNodes(nodes) {
  const pairs = new Map();
  nodes.forEach((node, a) => {
    nodes
      .map((other, b) => ({ b, far: node.distanceToSquared(other) }))
      .filter(({ b }) => b !== a)
      .sort((one, two) => one.far - two.far)
      .slice(0, NETWORK_PLANET_LINKS_EACH)
      .forEach(({ b }) => pairs.set(`${Math.min(a, b)}-${Math.max(a, b)}`, [a, b]));
  });
  return [...pairs.values()];
}

function buildWeb(texture, radius) {
  const colors = NETWORK_PLANET_COLORS.map((hex) =>
    new THREE.Color(hex).multiplyScalar(PARTICLE_BRIGHTNESS),
  );
  const nodes = placeNodes();
  const links = joinNodes(nodes);

  const positions = [];
  const tints = [];
  const sizes = [];
  // Where a point is along its link (0 to 1), when in its turn the link's
  // pulse sets off, and how fast it runs. A light has -1 for the first.
  const runs = [];

  nodes.forEach((node, i) => {
    const color = colors[i % colors.length];
    positions.push(node.x * radius, node.y * radius, node.z * radius);
    tints.push(color.r, color.g, color.b);
    sizes.push(NETWORK_PLANET_NODE_SIZE * (0.85 + Math.random() * 0.3));
    runs.push(-1, Math.random(), 0);
  });

  const point = new THREE.Vector3();
  links.forEach(([a, b], link) => {
    const color = colors[link % colors.length];
    const start = Math.random();
    const speed = NETWORK_PLANET_PULSE_SPEED * (0.6 + Math.random() * 0.8);
    // Now and then a pulse runs the other way.
    const [from, to] = Math.random() < 0.5 ? [nodes[a], nodes[b]] : [nodes[b], nodes[a]];

    for (let k = 1; k <= NETWORK_PLANET_LINK_POINTS; k++) {
      const along = k / (NETWORK_PLANET_LINK_POINTS + 1);
      // Along the curve of the ball, not straight through it.
      point.copy(from).lerp(to, along).normalize().multiplyScalar(radius);
      positions.push(point.x, point.y, point.z);
      tints.push(color.r, color.g, color.b);
      sizes.push(NETWORK_PLANET_LINK_SIZE);
      runs.push(along, start, speed);
    }
  });

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("aColor", new THREE.Float32BufferAttribute(tints, 3));
  geometry.setAttribute("aSize", new THREE.Float32BufferAttribute(sizes, 1));
  geometry.setAttribute("aRun", new THREE.Float32BufferAttribute(runs, 3));

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uTexture: { value: texture },
      uLinkGlow: { value: NETWORK_PLANET_LINK_GLOW },
    },
    vertexShader: /* glsl */ `
      attribute vec3 aColor, aRun;
      attribute float aSize;
      uniform float uTime, uLinkGlow;
      varying vec3 vColor;

      void main() {
        float glow;
        float swell = 1.0;
        if (aRun.x < 0.0) {
          // A light: steady, with a slow twinkle of its own.
          glow = 0.85 + 0.15 * sin(uTime * 1.3 + aRun.y * 6.283);
        } else {
          // A point of a link: faint, until the link's pulse comes by. The
          // pulse's head runs from one end to the other, over and over.
          float head = fract(uTime * aRun.z + aRun.y);
          float behind = fract(head - aRun.x + 1.0);
          float lit = pow(1.0 - behind, 7.0);
          glow = uLinkGlow + (1.6 - uLinkGlow) * lit;
          swell = 1.0 + 1.1 * lit;
        }
        vColor = aColor * glow;

        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        // A body drawn large and far off (in the About Me page's sky)
        // keeps its look: its points grow with it.
        float grown = length(modelMatrix[0].xyz);
        gl_PointSize = aSize * swell * (220.0 * grown / -mv.z);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uTexture;
      varying vec3 vColor;

      void main() {
        vec4 speck = texture2D(uTexture, gl_PointCoord);
        gl_FragColor = vec4(vColor * speck.rgb, speck.a);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  return { geometry, material };
}

const SHELL_VERTEX = /* glsl */ `
  varying vec3 vNormal, vToCamera;

  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vToCamera = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

/** The dark ball, lit along its edge in the planet's colour. */
function buildBall(color) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uBall: { value: new THREE.Color(NETWORK_PLANET_BALL_COLOR) },
      uRim: {
        value: new THREE.Color(color).multiplyScalar(
          PARTICLE_BRIGHTNESS * NETWORK_PLANET_RIM,
        ),
      },
    },
    vertexShader: SHELL_VERTEX,
    fragmentShader: /* glsl */ `
      uniform vec3 uBall, uRim;
      varying vec3 vNormal, vToCamera;

      void main() {
        float facing = max(dot(normalize(vNormal), normalize(vToCamera)), 0.0);
        float rim = pow(1.0 - facing, 2.4);
        gl_FragColor = vec4(uBall + uRim * rim, 1.0);
      }
    `,
  });
}

/** The glow round the ball: brightest against its edge, gone at its own. */
function buildHalo(color) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: {
        value: new THREE.Color(color).multiplyScalar(
          PARTICLE_BRIGHTNESS * NETWORK_PLANET_HALO_BRIGHTNESS,
        ),
      },
      // How steeply the far side of the halo faces away where it meets the
      // ball's edge, which is where the glow is at its full strength.
      uEdge: {
        value: Math.sqrt(1 - (BALL_SHARE / NETWORK_PLANET_HALO_REACH) ** 2),
      },
    },
    vertexShader: SHELL_VERTEX,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uEdge;
      varying vec3 vNormal, vToCamera;

      void main() {
        // The inside of the halo's far half is what is seen.
        float away = max(-dot(normalize(vNormal), normalize(vToCamera)), 0.0);
        float glow = pow(clamp(away / uEdge, 0.0, 1.0), 2.2);
        gl_FragColor = vec4(uColor * glow, glow);
      }
    `,
    side: THREE.BackSide,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
}

/**
 * @param {string} props.color - the planet's colour
 * @param {number} props.radius - the ball's radius
 * @param {Object} props.handlers - pointer handlers for the whole body
 */
export default function NetworkPlanetBody({ color, radius, handlers }) {
  const ref = useRef();
  const still = useMemo(() => prefersReducedMotion(), []);
  const texture = useMemo(() => createStarTexture(), []);
  const web = useMemo(() => buildWeb(texture, radius), [texture, radius]);
  const ball = useMemo(() => buildBall(color), [color]);
  const halo = useMemo(() => buildHalo(color), [color]);

  useEffect(() => () => texture.dispose(), [texture]);
  useEffect(
    () => () => {
      web.geometry.dispose();
      web.material.dispose();
    },
    [web],
  );
  useEffect(() => () => ball.dispose(), [ball]);
  useEffect(() => () => halo.dispose(), [halo]);

  useFrame(({ clock }) => {
    if (still) return;
    web.material.uniforms.uTime.value = clock.elapsedTime;
    if (ref.current) {
      ref.current.rotation.y = clock.elapsedTime * NETWORK_PLANET_TURN_SPEED;
      ref.current.rotation.x = clock.elapsedTime * NETWORK_PLANET_TURN_SPEED * 0.3;
    }
  });

  return (
    <>
      {/* The ball hides the far side of the web, and takes the pointer. */}
      <mesh material={ball} {...handlers}>
        <sphereGeometry args={[radius * BALL_SHARE, 48, 32]} />
      </mesh>
      <mesh material={halo} raycast={() => null}>
        <sphereGeometry args={[radius * NETWORK_PLANET_HALO_REACH, 48, 32]} />
      </mesh>

      <points
        ref={ref}
        geometry={web.geometry}
        material={web.material}
        frustumCulled={false}
        raycast={() => null}
      />
    </>
  );
}
