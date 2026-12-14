// src/planets/coaching-dashboard/Athlete.jsx
// The athlete: a figure made of points, like a body scan, wearing the smart
// shirt. The shirt's points lie in rows and columns of thread, a heart beats
// in the chest and each beat runs out along the threads, and three sensors
// sit on the cloth. It waits, breathing, and answers the ball with a spike,
// a block or a dig. A click on it starts a scan.
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { SENSOR, SENSORS, buildAthlete } from "./athleteShape";
import { SCANS } from "./labState";
import { JOINT, JOINTS, POSES, poseAt } from "./poses";
import { SIGNAL_COLORS, shared } from "./shared";
import {
  ATHLETE_GLOW,
  ATHLETE_HIT_RADIUS,
  ATHLETE_POINTS,
  ATHLETE_POINTS_LOW,
  ATHLETE_POINT_SIZE,
  CLICK_SLOP,
  COLORS,
  HEART_SIZE,
  SCAN_GAIN,
  SCAN_TIME,
  SCAN_WIDTH,
  SENSOR_FLARE_TIME,
  SENSOR_GLOW,
  SENSOR_SIZE,
  SHIRT_GLOW,
  THREAD_PULSE,
} from "./tuning";
import { breathShape } from "./vitals";

const HEART = SENSORS[SENSOR.heart];
// The joints that rise and fall with a breath.
const UPPER = ["chest", "neck", "head", "shR", "elR", "haR", "shL", "elL", "haL"].map(
  (name) => JOINT[name],
);
const AXES = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1)];
const HIT_HEIGHT = 2.3;

function buildMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      ...shared,
      uJoints: { value: JOINTS.map(() => new THREE.Vector3()) },
      uBody: { value: new THREE.Color(COLORS.teal) },
      uThread: { value: new THREE.Color(COLORS.tealPale) },
      uSensor: { value: new THREE.Color(COLORS.ice) },
      uHeartColor: { value: new THREE.Color(COLORS.heart) },
      uSize: { value: ATHLETE_POINT_SIZE },
      uSensorSize: { value: SENSOR_SIZE },
      uSensorGlow: { value: SENSOR_GLOW },
      uBodyGlow: { value: ATHLETE_GLOW },
      uShirtGlow: { value: SHIRT_GLOW },
      uThreadPulse: { value: THREAD_PULSE },
      uBeatAge: { value: 10 }, // seconds since the last beat began
      uBreath: { value: 0 }, // how far the chest has swelled
      uSensors: { value: SENSORS.map(() => 0) }, // how lit each sensor is
      uScanPlane: { value: new THREE.Vector4(0, 1, 0, 0) },
      uScanColor: { value: new THREE.Color() },
      uScanPower: { value: 0 },
      uScanWidth: { value: SCAN_WIDTH },
      uScanGain: { value: SCAN_GAIN },
    },
    vertexShader: /* glsl */ `
      attribute vec2 aBone;
      attribute float aAlong, aAcross;
      attribute vec3 aOffset;
      attribute vec4 aLook;
      uniform vec3 uJoints[${JOINTS.length}];
      uniform vec3 uBody, uThread, uSensor, uHeartColor, uScanColor;
      uniform float uPixels, uTime, uSize, uSensorSize, uSensorGlow, uBodyGlow, uShirtGlow;
      uniform float uThreadPulse, uBeatAge, uBreath, uScanPower, uScanWidth, uScanGain;
      uniform float uSensors[${SENSORS.length}];
      uniform vec4 uScanPlane;
      varying vec3 vColor;

      void main() {
        // The part of the body the point is on: a bone from one joint to
        // another, or a ball round one joint.
        vec3 a = uJoints[int(aBone.x + 0.5)];
        vec3 b = uJoints[int(aBone.y + 0.5)];
        vec3 axis = b - a;
        float len = length(axis);
        axis = len > 0.0001 ? axis / len : vec3(0.0, 1.0, 0.0);

        // Two directions square to the bone. They are taken from the
        // athlete's own left-to-right, so the front of the shirt stays the
        // front however the body leans.
        vec3 ref = aAcross > 0.5 ? vec3(0.0, 1.0, 0.0) : vec3(0.0, 0.0, 1.0);
        vec3 u = cross(ref, axis);
        if (dot(u, u) < 0.0025) u = cross(vec3(0.0, 1.0, 0.0), axis);
        u = normalize(u);
        vec3 v = cross(axis, u);

        float kind = aLook.x;
        float swell = kind > 0.5 ? 1.0 + uBreath : 1.0; // the shirt breathes
        vec3 place = mix(a, b, aAlong)
          + (u * aOffset.x + v * aOffset.y) * swell
          + axis * aOffset.z;

        float twinkle = 0.8 + 0.2 * sin(uTime * 2.3 + aLook.w * 40.0);
        vec3 color;
        float size = uSize;
        if (kind < 0.5) {
          color = uBody * uBodyGlow * twinkle;
        } else if (kind < 1.5) {
          // A thread: each beat runs out along the cloth from the heart.
          float fromWave = (aLook.y - uBeatAge * 2.2) / 0.16;
          float wave = exp(-fromWave * fromWave) * max(0.0, 1.0 - uBeatAge * 1.6);
          color = uThread * uShirtGlow * (0.75 + uThreadPulse * wave) * twinkle;
          color = mix(color, uHeartColor * uShirtGlow * 1.6, wave * 0.55);
          size *= 1.0 + 0.35 * wave;
        } else {
          float flare = uSensors[int(aLook.z + 0.5)];
          color = uSensor * (uSensorGlow + 2.4 * flare);
          size = uSensorSize * (1.0 + 0.6 * flare);
        }

        // Under the scan's plane everything lights up.
        float off = dot(uScanPlane.xyz, place) - uScanPlane.w;
        float fromScan = off / uScanWidth;
        float lit = exp(-fromScan * fromScan) * uScanPower;
        color += uScanColor * lit * uScanGain;
        size *= 1.0 + 0.5 * lit;

        vColor = color;
        vec4 mv = viewMatrix * vec4(place, 1.0);
        gl_PointSize = max(size * uPixels / -mv.z, 1.5);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vColor;

      void main() {
        float edge = length(gl_PointCoord - 0.5);
        float disc = 1.0 - smoothstep(0.2, 0.5, edge);
        gl_FragColor = vec4(vColor * disc, 1.0);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
}

const pose = new Float32Array(JOINTS.length * 3); // scratch
const pelvis = new THREE.Vector3();
const chest = new THREE.Vector3();

/**
 * @param {Object} props.lab - the scene's state
 * @param {boolean} props.low - true on a small or struggling screen
 * @param {Function} props.onHover - called with "wearables", or null: the
 *   athlete is the first station of the data path
 * @param {Function} props.onPick - called with "wearables" on a click
 */
export default function Athlete({ lab, low, onHover, onPick }) {
  const heart = useRef();
  const hit = useRef();
  const hovered = useRef(false);

  const geometry = useMemo(
    () => buildAthlete(low ? ATHLETE_POINTS_LOW : ATHLETE_POINTS),
    [low],
  );
  const material = useMemo(() => buildMaterial(), []);
  const heartMaterial = useMemo(
    () => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false }),
    [],
  );
  const heartColor = useMemo(() => new THREE.Color(COLORS.heart), []);

  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(
    () => () => {
      material.dispose();
      heartMaterial.dispose();
    },
    [material, heartMaterial],
  );
  // The pointer is put back if the page is left with it on the athlete.
  useEffect(
    () => () => {
      if (hovered.current) document.body.style.cursor = "default";
    },
    [],
  );

  useFrame(() => {
    const { uniforms } = material;
    const { time, athlete, rally, scan } = lab;

    // The pose: a move's, timed against the ball being met, or waiting.
    if (rally) poseAt(rally.move, time - rally.contactAt, pose);
    else pose.set(POSES.ready);

    // Breathing lifts the chest and shoulders a little, and swells the shirt.
    const breath = lab.still ? 0 : breathShape(lab.breathPhase % 1);
    for (const joint of UPPER) pose[joint * 3 + 1] += 0.011 * breath;
    uniforms.uBreath.value = 0.03 * (0.5 + 0.5 * breath);

    const joints = uniforms.uJoints.value;
    for (let i = 0; i < joints.length; i++) {
      joints[i].set(
        athlete.x + pose[i * 3],
        athlete.y + pose[i * 3 + 1],
        athlete.z + pose[i * 3 + 2],
      );
    }

    uniforms.uBeatAge.value = lab.still ? 10 : time - lab.beatAt;

    // Each sensor fades from when it was last lit; the heart's also beats.
    for (let i = 0; i < SENSORS.length; i++) {
      const left = Math.max(0, 1 - (time - lab.sensorAt[i]) / SENSOR_FLARE_TIME);
      uniforms.uSensors.value[i] = left * left + (i === SENSOR.heart ? 0.4 * lab.beat : 0);
    }

    if (scan) {
      const { axis } = SCANS[scan.kind];
      const from = axis === 0 ? athlete.x : axis === 1 ? athlete.y : athlete.z;
      const gone = (time - scan.at) / SCAN_TIME;
      uniforms.uScanPlane.value.set(
        AXES[axis].x,
        AXES[axis].y,
        AXES[axis].z,
        from + lab.scanPlace(),
      );
      uniforms.uScanColor.value.copy(SIGNAL_COLORS[scan.tint]);
      uniforms.uScanPower.value = Math.min(1, gone * 5, (1 - gone) * 5);
    } else {
      uniforms.uScanPower.value = 0;
    }

    // The heart: a light inside the chest, on the left, that swells as it beats.
    pelvis.copy(joints[JOINT.pelvis]);
    chest.copy(joints[JOINT.chest]);
    heart.current.position.lerpVectors(pelvis, chest, HEART.along);
    heart.current.position.x += 0.06;
    heart.current.position.z -= 0.06;
    heart.current.scale.setScalar(HEART_SIZE * (1 + 0.9 * lab.beat));
    heartMaterial.color.copy(heartColor).multiplyScalar(0.9 + 1.7 * lab.beat);
    heartMaterial.opacity = 0.75 + 0.25 * lab.beat;

    hit.current.position.set(athlete.x + 0.1, athlete.y + HIT_HEIGHT / 2, athlete.z);
  });

  return (
    <>
      <points
        geometry={geometry}
        material={material}
        frustumCulled={false}
        raycast={() => null}
      />

      <mesh ref={heart} material={heartMaterial} raycast={() => null}>
        <sphereGeometry args={[1, 16, 12]} />
      </mesh>

      {/* The figure is points, which take no clicks, so this unseen column
          takes the pointer for it. */}
      <mesh
        ref={hit}
        visible={false}
        onClick={(e) => {
          e.stopPropagation();
          if (e.delta > CLICK_SLOP) return; // that was a drag of the camera
          lab.scanAthlete();
          onPick?.("wearables");
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          hovered.current = true;
          document.body.style.cursor = "pointer";
          onHover?.("wearables");
        }}
        onPointerOut={() => {
          hovered.current = false;
          document.body.style.cursor = "default";
          onHover?.(null);
        }}
      >
        <cylinderGeometry args={[ATHLETE_HIT_RADIUS, ATHLETE_HIT_RADIUS, HIT_HEIGHT, 12]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>
    </>
  );
}
