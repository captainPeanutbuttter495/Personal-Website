import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useWarpProgress } from "./useWarpProgress";
import {
  CAMERA_FOV,
  DEFAULT_CAMERA_POS,
  DEFAULT_TARGET,
  FOCUS_DISTANCE,
  FOCUS_LERP_SPEED,
  RETURN_LERP_SPEED,
  TARGET_LERP_SPEED,
  WARP_END_DISTANCE,
  WARP_FOV,
  WARP_RETURN_PULLBACK,
} from "./tuning";

export default function CameraRig({
  focusPoint,
  mode,
  setMode,
  controlsRef,
  warp,
  onWarpDone,
}) {
  const { camera } = useThree();

  const desiredTarget = useMemo(() => new THREE.Vector3(), []);
  const desiredCamPos = useMemo(() => new THREE.Vector3(), []);
  const dir = useMemo(() => new THREE.Vector3(), []);
  const warpFrom = useMemo(() => new THREE.Vector3(), []);

  const warpProgress = useWarpProgress(warp);
  const warpStarted = useRef(null);
  const warpFinished = useRef(null);

  useEffect(() => {
    camera.position.copy(DEFAULT_CAMERA_POS);
  }, [camera]);

  useFrame(({ clock }) => {
    const controls = controlsRef.current;
    if (!controls) return;

    if (warp) {
      const p = warpProgress(clock);
      let strength; // 0 = normal flight, 1 = full warp

      if (warp.phase === "out" && focusPoint) {
        // Dive into the planet, slowly at first and then very fast.
        if (warpStarted.current !== warp) {
          warpStarted.current = warp;
          warpFrom.copy(camera.position);
        }

        desiredTarget.set(focusPoint[0], focusPoint[1], focusPoint[2]);
        controls.target.lerp(desiredTarget, 0.2);

        dir.copy(warpFrom).sub(desiredTarget).normalize();
        desiredCamPos
          .copy(desiredTarget)
          .addScaledVector(dir, WARP_END_DISTANCE);
        camera.position.lerpVectors(warpFrom, desiredCamPos, p * p * p);
        strength = p * p;
      } else {
        // Drop out of warp: arrive from far back and brake into the usual view.
        const braked = 1 - (1 - p) ** 3;
        controls.target.copy(DEFAULT_TARGET);
        camera.position.copy(DEFAULT_CAMERA_POS);
        camera.position.z += WARP_RETURN_PULLBACK * (1 - braked);
        strength = (1 - p) ** 2;
      }

      camera.fov = CAMERA_FOV + (WARP_FOV - CAMERA_FOV) * strength;
      camera.updateProjectionMatrix();
      // Not controls.update(): its minimum distance would stop the dive.
      camera.lookAt(controls.target);

      if (p >= 1 && warpFinished.current !== warp) {
        warpFinished.current = warp;
        onWarpDone(warp);
      }
      return;
    }

    if (focusPoint) {
      desiredTarget.set(focusPoint[0], focusPoint[1], focusPoint[2]);
      controls.target.lerp(desiredTarget, TARGET_LERP_SPEED);

      if (mode === "focusing") {
        dir.copy(camera.position).sub(controls.target).normalize();
        desiredCamPos
          .copy(controls.target)
          .add(dir.multiplyScalar(FOCUS_DISTANCE));
        camera.position.lerp(desiredCamPos, FOCUS_LERP_SPEED);

        if (camera.position.distanceTo(desiredCamPos) < 0.5) {
          // Only if still focusing: a release may have landed since this
          // frame's props were captured, and it must not be overwritten.
          setMode((m) => (m === "focusing" ? "locked" : m));
        }
      }

      controls.update();
      return;
    }

    if (mode === "returning") {
      controls.target.lerp(DEFAULT_TARGET, RETURN_LERP_SPEED);
      camera.position.lerp(DEFAULT_CAMERA_POS, RETURN_LERP_SPEED);

      if (
        camera.position.distanceTo(DEFAULT_CAMERA_POS) < 0.5 &&
        controls.target.distanceTo(DEFAULT_TARGET) < 0.5
      ) {
        setMode((m) => (m === "returning" ? "idle" : m));
      }

      controls.update();
    }
  });

  return null;
}
