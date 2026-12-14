// src/planets/coaching-dashboard/Ball.jsx
// The volleyball. It hovers over the far half of the court, above a ring on
// the floor, until it is clicked; then it comes over the net, the athlete
// answers it, and it flies back to land somewhere new. It leaves a short
// trail in flight and a flash where it is met.
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { VOLLEYBALL_GLSL } from "../../shared/volleyballSeams";
import { shared } from "./shared";
import {
  BALL_GLOW,
  BALL_HIT_RADIUS,
  BALL_RADIUS,
  CLICK_SLOP,
  COLORS,
} from "./tuning";

const TRAIL = 22; // points in the trail
const TRAIL_EVERY = 0.014; // seconds from one to the next
const FLASH_TIME = 0.4; // seconds the flash at the hands lasts
const SPIN = 5; // radians a second in flight

function buildBallMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(COLORS.ice).multiplyScalar(BALL_GLOW) },
      uSeam: { value: new THREE.Color(COLORS.teal) },
      uAlpha: { value: 1 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vPlace, vNormal, vToCamera;

      void main() {
        vPlace = position;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vToCamera = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor, uSeam;
      uniform float uAlpha;
      varying vec3 vPlace, vNormal, vToCamera;

      ${VOLLEYBALL_GLSL}

      void main() {
        float seam = volleyballSeam(normalize(vPlace), 0.035);
        // Clamped at both ends: a hair over 1 would make the power below
        // not a number.
        float facing = clamp(dot(normalize(vNormal), normalize(vToCamera)), 0.0, 1.0);
        // Brightest round its edge, as a ball of light is.
        vec3 color = uColor * (0.5 + 0.5 * pow(1.0 - facing, 1.5));
        color = mix(color, uSeam * 0.5, seam);
        gl_FragColor = vec4(color, uAlpha);
      }
    `,
    transparent: true,
  });
}

function buildTrail() {
  const geometry = new THREE.BufferGeometry();
  const position = new THREE.Float32BufferAttribute(new Float32Array(TRAIL * 3), 3);
  const power = new THREE.Float32BufferAttribute(new Float32Array(TRAIL), 1);
  position.setUsage(THREE.DynamicDrawUsage);
  power.setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute("position", position);
  geometry.setAttribute("aPower", power);

  const material = new THREE.ShaderMaterial({
    uniforms: {
      ...shared,
      uColor: { value: new THREE.Color(COLORS.tealPale) },
      uSize: { value: BALL_RADIUS * 1.7 },
    },
    vertexShader: /* glsl */ `
      attribute float aPower;
      uniform float uPixels, uSize;
      varying float vPower;

      void main() {
        vPower = aPower;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = uSize * (0.35 + 0.65 * aPower) * uPixels / -mv.z;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      varying float vPower;

      void main() {
        if (vPower <= 0.0) discard;
        float edge = length(gl_PointCoord - 0.5);
        float disc = 1.0 - smoothstep(0.1, 0.5, edge);
        gl_FragColor = vec4(uColor * disc * vPower * 0.6, 1.0);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  return { geometry, material };
}

/** @param {Object} props.lab - the scene's state */
export default function Ball({ lab }) {
  const ball = useRef();
  const hit = useRef();
  const ring = useRef();
  const flash = useRef();
  const hovered = useRef(false);
  // Where the ball has just been, newest first, and when the last was noted.
  const trail = useRef({ spots: [], notedAt: 0 });

  const ballMaterial = useMemo(() => buildBallMaterial(), []);
  const trailParts = useMemo(() => buildTrail(), []);
  const ringMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: COLORS.tealPale,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    [],
  );
  const flashMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: COLORS.ice,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );

  useEffect(
    () => () => {
      ballMaterial.dispose();
      trailParts.geometry.dispose();
      trailParts.material.dispose();
      ringMaterial.dispose();
      flashMaterial.dispose();
    },
    [ballMaterial, trailParts, ringMaterial, flashMaterial],
  );
  useEffect(
    () => () => {
      if (hovered.current) document.body.style.cursor = "default";
    },
    [],
  );

  useFrame((_, delta) => {
    const { time, rally } = lab;
    const flying = Boolean(rally) && time < rally.bounceEnd;

    ball.current.position.copy(lab.ball);
    ball.current.visible = lab.ballAlpha > 0.01;
    ballMaterial.uniforms.uAlpha.value = lab.ballAlpha;
    if (flying) {
      ball.current.rotation.x += SPIN * delta;
      ball.current.rotation.z += SPIN * 0.6 * delta;
    } else if (!lab.still) {
      ball.current.rotation.y += 0.5 * delta;
    }
    hit.current.position.copy(lab.ball);

    // The ring on the floor under the waiting ball: it breathes slowly, and
    // goes while the ball is away.
    const waiting = !rally ? 1 : time >= rally.bounceEnd ? lab.ballAlpha : 0;
    ring.current.position.set(lab.ballRest.x, 0.02, lab.ballRest.z);
    ring.current.scale.setScalar(1 + (lab.still ? 0 : 0.12 * Math.sin(time * 2.2)));
    ringMaterial.opacity = (hovered.current ? 0.85 : 0.5) * waiting;

    // The trail: where the ball was at each of the last few moments.
    const { spots } = trail.current;
    if (flying) {
      if (time - trail.current.notedAt >= TRAIL_EVERY) {
        trail.current.notedAt = time;
        spots.unshift(lab.ball.clone());
        if (spots.length > TRAIL) spots.pop();
      }
    } else if (spots.length) {
      spots.pop(); // it runs out once the ball has stopped
    }
    const position = trailParts.geometry.attributes.position;
    const power = trailParts.geometry.attributes.aPower;
    for (let i = 0; i < TRAIL; i++) {
      const spot = spots[i];
      if (spot) position.setXYZ(i, spot.x, spot.y, spot.z);
      power.setX(i, spot ? 1 - i / TRAIL : 0);
    }
    position.needsUpdate = true;
    power.needsUpdate = true;

    // The flash where the ball is met.
    const since = time - lab.contactAt;
    const lit = rally && since >= 0 && since < FLASH_TIME;
    flash.current.visible = Boolean(lit);
    if (lit) {
      const gone = since / FLASH_TIME;
      flash.current.position.copy(rally.meet);
      flash.current.scale.setScalar(0.12 + 0.6 * gone);
      flashMaterial.opacity = 0.8 * (1 - gone) ** 2;
    }
  });

  return (
    <>
      <mesh ref={ball} material={ballMaterial} raycast={() => null}>
        <sphereGeometry args={[BALL_RADIUS, 24, 16]} />
      </mesh>

      <points
        geometry={trailParts.geometry}
        material={trailParts.material}
        frustumCulled={false}
        raycast={() => null}
      />

      <mesh ref={ring} rotation-x={-Math.PI / 2} material={ringMaterial} raycast={() => null}>
        <ringGeometry args={[0.42, 0.47, 48]} />
      </mesh>

      <mesh ref={flash} visible={false} material={flashMaterial} raycast={() => null}>
        <sphereGeometry args={[1, 16, 12]} />
      </mesh>

      {/* The ball is small, so this unseen, larger one takes the pointer. */}
      <mesh
        ref={hit}
        visible={false}
        onClick={(e) => {
          e.stopPropagation();
          if (e.delta > CLICK_SLOP) return; // that was a drag of the camera
          lab.serve();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          hovered.current = true;
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          hovered.current = false;
          document.body.style.cursor = "default";
        }}
      >
        <sphereGeometry args={[BALL_HIT_RADIUS, 12, 8]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>
    </>
  );
}
