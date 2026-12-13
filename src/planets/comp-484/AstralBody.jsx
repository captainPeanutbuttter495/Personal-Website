// src/planets/comp-484/AstralBody.jsx
// Astral projection. The spiral's core is the body. A click on it and a
// figure of light unfolds out of it on a silver cord, and the camera goes
// with the figure: up over the spiral, round, and down its middle, until the
// cord pulls everything back in. A second click pulls it back early.
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

import { createStarTexture } from "../../shared/starTexture";
import Hint from "./Hint";
import { ease, flyBack, flyOut, leave, planFlight } from "./astralFlight";
import { buildFigure } from "./astralShape";
import {
  ASTRAL_OUT_TIME,
  ASTRAL_RETURN_TIME,
  CAMERA_FOV,
  CLICK_SLOP,
  CORD_BEADS,
  CORD_BEAD_SIZE,
  CORD_COLOR,
  CORD_SLACK,
  CORE_COLOR,
  CORE_GLOW_SIZE,
  CORE_HINT,
  CORE_RADIUS,
  CORE_RETURN_HINT,
  GHOST_COLOR,
  GHOST_HEART_COLOR,
  GHOST_ASIDE,
  GHOST_HEIGHT,
  GHOST_LEAD,
  GHOST_POINTS,
  GHOST_POINT_SIZE,
  GHOST_SHADE,
} from "./tuning";

const HINT_PLACE = [0, CORE_RADIUS + 0.7, 0];
// Where the figure hovers when the camera may not move (reduced motion).
const STILL_PLACE = new THREE.Vector3(0, 4.4, 2);
const PIXELS_PER_UNIT =
  1 / (2 * Math.tan(THREE.MathUtils.degToRad(CAMERA_FOV) / 2));

const GHOST_VERTEX = /* glsl */ `
  attribute vec3 aScatter;
  attribute float aPhase;
  uniform float uForm, uTime, uSize, uScale;
  varying float vGlow, vHeart;

  void main() {
    // Not yet formed, the points are a tight ball of sparks; they find
    // their places one after another.
    float found = smoothstep(0.0, 1.0, clamp(uForm * 1.4 - aPhase * 0.4, 0.0, 1.0));
    vec3 place = mix(aScatter * 0.25, position, found);
    place += aScatter * 0.04 * sin(uTime * 2.0 + aPhase * 40.0);

    vHeart = 1.0 - smoothstep(0.0, 0.9, length(position - vec3(0.0, 0.15, 0.1)));
    vGlow = (0.55 + 0.45 * sin(uTime * 3.0 + aPhase * 6.2832)) * uForm;

    vec4 mv = modelViewMatrix * vec4(place, 1.0);
    gl_PointSize = min(uSize * uScale / max(-mv.z, 0.001) * (0.7 + 0.6 * aPhase), 64.0);
    gl_Position = projectionMatrix * mv;
  }
`;

const GHOST_FRAGMENT = /* glsl */ `
  uniform vec3 uColor, uHeartColor;
  varying float vGlow, vHeart;

  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float soft = 1.0 - smoothstep(0.0, 1.0, d);
    gl_FragColor = vec4(mix(uColor, uHeartColor, vHeart), soft * soft * vGlow * 0.65);
  }
`;

const toCore = new THREE.Vector3();
const lead = new THREE.Vector3();
const across = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);

/**
 * @param {Object} props.trip - the trip's state; this keeps its `astral` part
 *   up to date
 * @param {Object} props.controls - ref to the orbit controls, which are
 *   switched off for the flight
 * @param {boolean} props.still - the camera stays where it is, and the
 *   figure only appears above the core (reduced motion)
 */
export default function AstralBody({ trip, controls, still }) {
  const camera = useThree((state) => state.camera);
  const ghost = useRef();
  const glow = useRef();
  const shade = useRef();
  const [hovered, setHovered] = useState(false);
  const [away, setAway] = useState(false); // out of the body; for the hint

  // "in" the body, on the way "out", or being pulled "back".
  const state = useRef({
    phase: "in",
    since: 0,
    flight: null,
    form: 0, // how far the figure has unfolded
    // As things stood when the cord pulled.
    had: { out: 0, surge: 0, form: 0, place: new THREE.Vector3() },
    place: new THREE.Vector3(), // where the figure is
  });
  const now = useRef(0);

  const star = useMemo(() => createStarTexture(), []);
  const figure = useMemo(() => {
    const { positions, scatter, phases } = buildFigure(GHOST_POINTS, GHOST_HEIGHT);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("aScatter", new THREE.BufferAttribute(scatter, 3));
    geometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));

    const material = new THREE.ShaderMaterial({
      uniforms: {
        uForm: { value: 0 },
        uTime: { value: 0 },
        uSize: { value: GHOST_POINT_SIZE },
        uScale: { value: 1 },
        uColor: { value: new THREE.Color(GHOST_COLOR) },
        uHeartColor: { value: new THREE.Color(GHOST_HEART_COLOR) },
      },
      vertexShader: GHOST_VERTEX,
      fragmentShader: GHOST_FRAGMENT,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: false,
    });
    return { geometry, material };
  }, []);

  const cord = useMemo(() => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array(CORD_BEADS * 3), 3),
    );
    const material = new THREE.PointsMaterial({
      map: star,
      color: CORD_COLOR,
      size: CORD_BEAD_SIZE,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: false,
      toneMapped: false,
    });
    return { geometry, material };
  }, [star]);

  useEffect(
    () => () => {
      star.dispose();
      figure.geometry.dispose();
      figure.material.dispose();
      cord.geometry.dispose();
      cord.material.dispose();
    },
    [star, figure, cord],
  );

  // Leaving the page in mid-flight must not leave the controls off, or the
  // trip thinking it is still out.
  useEffect(() => {
    const orbit = controls;
    const astral = trip.astral;
    return () => {
      if (orbit.current) orbit.current.enabled = true;
      astral.out = 0;
      astral.surge = 0;
      document.body.style.cursor = "default";
    };
  }, [controls, trip]);

  function pullBack() {
    const s = state.current;
    leave(s.flight, camera);
    s.had.out = trip.astral.out;
    s.had.surge = trip.astral.surge;
    s.had.form = s.form;
    s.had.place.copy(s.place);
    s.phase = "back";
    s.since = now.current;
  }

  function click() {
    const s = state.current;

    if (still) {
      // No flight: the figure only shows itself, and goes again.
      s.form = s.form > 0 ? 0 : 1;
      s.place.copy(STILL_PLACE);
      setAway(s.form > 0);
      return;
    }

    if (s.phase === "in") {
      s.flight = planFlight(camera, s.flight);
      s.phase = "out";
      s.since = now.current;
      if (controls.current) controls.current.enabled = false;
      setAway(true);
    } else if (s.phase === "out") {
      pullBack();
    }
  }

  useFrame(({ clock, gl }) => {
    const s = state.current;
    const astral = trip.astral;
    now.current = clock.elapsedTime;
    const age = clock.elapsedTime - s.since;

    if (s.phase === "out") {
      const u = Math.min(1, age / ASTRAL_OUT_TIME);
      flyOut(s.flight, u, camera);
      astral.out = THREE.MathUtils.smoothstep(u, 0, 0.1);
      astral.surge = THREE.MathUtils.smoothstep(u, 0.55, 0.95);
      s.form = THREE.MathUtils.smoothstep(u, 0.03, 0.22);

      // The figure flies ahead of the camera, toward the core, and comes
      // up out of the core to get there.
      toCore.copy(camera.position).negate();
      const far = toCore.length();
      toCore.normalize();
      const ahead = Math.min(GHOST_LEAD, Math.max(0, far - 1.5));
      lead.copy(camera.position).addScaledVector(toCore, ahead);
      // Off to one side of the view, so it is seen against the tunnel and
      // not lost in the glare of the core; less so as the two close in.
      const aside = (ahead / GHOST_LEAD) * s.flight.side;
      lead
        .addScaledVector(
          across.set(1, 0, 0).applyQuaternion(camera.quaternion),
          GHOST_ASIDE * aside,
        )
        .addScaledVector(
          across.set(0, 1, 0).applyQuaternion(camera.quaternion),
          GHOST_ASIDE * 0.3 * Math.abs(aside),
        );
      s.place.copy(lead).multiplyScalar(ease(Math.min(1, u * 4)));

      if (u >= 1) pullBack();
    } else if (s.phase === "back") {
      const v = Math.min(1, age / ASTRAL_RETURN_TIME);
      flyBack(s.flight, v, camera);
      const left = 1 - ease(v);
      astral.out = s.had.out * left;
      astral.surge = s.had.surge * left;
      s.form = s.had.form * left;
      s.place.copy(s.had.place).multiplyScalar(left); // drawn back into the core

      if (v >= 1) {
        // Exactly where it started, and the visitor has the camera again.
        camera.position.copy(s.flight.home.position);
        camera.quaternion.copy(s.flight.home.quaternion);
        camera.up.set(0, 1, 0);
        if (controls.current) {
          controls.current.enabled = true;
          controls.current.update();
        }
        astral.out = 0;
        astral.surge = 0;
        s.form = 0;
        s.place.set(0, 0, 0);
        s.phase = "in";
        setAway(false);
      }
    }

    // The figure, facing the camera.
    const body = ghost.current;
    body.visible = s.form > 0.001;
    body.position.copy(s.place);
    body.quaternion.copy(camera.quaternion);
    figure.material.uniforms.uForm.value = s.form;
    shade.current.material.opacity = s.form * GHOST_SHADE;
    figure.material.uniforms.uTime.value = still ? 0 : clock.elapsedTime;
    figure.material.uniforms.uScale.value =
      gl.domElement.height * PIXELS_PER_UNIT;

    // The cord: beads of light from the core to the figure, sagging and
    // snaking between them.
    cord.material.opacity = s.form * 0.9;
    if (s.form > 0.001) {
      const beads = cord.geometry.attributes.position;
      across.crossVectors(s.place, UP);
      if (across.lengthSq() < 0.0001) across.set(1, 0, 0);
      across.normalize();
      const t = still ? 0 : clock.elapsedTime;
      for (let i = 0; i < CORD_BEADS; i++) {
        const along = i / (CORD_BEADS - 1);
        const slack = Math.sin(along * Math.PI) * CORD_SLACK * s.form;
        const snake = Math.sin(along * 9 + t * 1.7) * 0.35 * slack;
        const sag = (-0.6 + 0.3 * Math.sin(along * 5 - t * 1.3)) * slack;
        beads.setXYZ(
          i,
          s.place.x * along + across.x * snake,
          s.place.y * along + across.y * snake + sag,
          s.place.z * along + across.z * snake,
        );
      }
      beads.needsUpdate = true;
    }

    // The core beats slowly, and brightens under the pointer.
    const beat = still ? 0 : Math.sin(clock.elapsedTime * 1.6) * 0.12;
    glow.current.scale.setScalar(
      CORE_GLOW_SIZE * (1 + beat) * (hovered ? 1.35 : 1),
    );
  });

  const handlers = {
    onClick: (e) => {
      e.stopPropagation();
      if (e.delta > CLICK_SLOP) return; // that was a drag of the camera
      click();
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
    <>
      {/* The core: the body the figure leaves and comes back to. */}
      <sprite ref={glow} scale={CORE_GLOW_SIZE}>
        <spriteMaterial
          map={star}
          color={CORE_COLOR}
          transparent
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          depthTest={false}
          toneMapped={false}
        />
      </sprite>
      <mesh visible={false} {...handlers}>
        <sphereGeometry args={[CORE_RADIUS, 16, 12]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>
      {hovered && (
        <Hint position={HINT_PLACE}>
          {away ? CORE_RETURN_HINT : CORE_HINT}
        </Hint>
      )}

      <points
        geometry={cord.geometry}
        material={cord.material}
        frustumCulled={false}
      />

      {/* The figure, and an unseen ball round it: once it is out, a click
          on it calls it back as a click on the core does. */}
      <group ref={ghost} visible={false}>
        {/* A patch of dark behind the figure, so its light shows against
            a picture that is all light. */}
        <sprite ref={shade} scale={GHOST_HEIGHT * 2.1} renderOrder={1}>
          <spriteMaterial
            map={star}
            color="#000000"
            transparent
            opacity={0}
            depthWrite={false}
            depthTest={false}
            toneMapped={false}
          />
        </sprite>
        <points
          geometry={figure.geometry}
          material={figure.material}
          frustumCulled={false}
          renderOrder={2}
        />
        {away && (
          <mesh visible={false} {...handlers}>
            <sphereGeometry args={[GHOST_HEIGHT * 0.5, 12, 8]} />
            <meshBasicMaterial transparent opacity={0} />
          </mesh>
        )}
      </group>
    </>
  );
}
