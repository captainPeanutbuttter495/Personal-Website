// src/planets/about-me/OceanScene.jsx
import * as THREE from "three";
import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Text } from "@react-three/drei";
import { Water } from "three/examples/jsm/objects/Water.js";
import { Sky } from "three/examples/jsm/objects/Sky.js";

import { openModal } from "../../shared/modalStore";

// Interactive floating sphere component with label
function FloatingSphere({
  position,
  radius = 8,
  speed = 1,
  offset = 0,
  label,
  panelId,
  color = 0xffffff,
}) {
  const groupRef = useRef();
  const meshRef = useRef();
  const [hovered, setHovered] = useState(false);
  const [scale, setScale] = useState(1);

  // Smooth scale animation on hover
  useFrame(({ clock }) => {
    if (groupRef.current) {
      const time = clock.getElapsedTime() * speed + offset;
      groupRef.current.position.y = position[1] + Math.sin(time) * 5;
    }
    if (meshRef.current) {
      const time = clock.getElapsedTime() * speed + offset;
      meshRef.current.rotation.x = time * 0.5;
      meshRef.current.rotation.z = time * 0.51;
    }
    // Smooth scale transition
    const targetScale = hovered ? 1.15 : 1;
    setScale((prev) => prev + (targetScale - prev) * 0.1);
  });

  return (
    <group ref={groupRef} position={position}>
      {/* Hint text (above label when hovered) */}
      {hovered && (
        <Text
          position={[0, radius + 16, 0]}
          fontSize={3}
          color="#ffcc00"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.2}
          outlineColor="#000000"
        >
          double-click to open
        </Text>
      )}

      {/* Floating label above sphere */}
      <Text
        position={[0, radius + 10, 0]}
        fontSize={6}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.3}
        outlineColor="#000000"
        font={undefined}
      >
        {label}
      </Text>

      {/* The sphere */}
      <mesh
        ref={meshRef}
        scale={scale}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = "auto";
        }}
        onDoubleClick={(e) => {
          e.stopPropagation();
          openModal(panelId);
        }}
      >
        <sphereGeometry args={[radius, 32, 32]} />
        <meshStandardMaterial
          roughness={0.1}
          metalness={0.9}
          color={hovered ? 0xffd700 : color}
          emissive={hovered ? 0x332200 : 0x000000}
        />
      </mesh>

      {/* Glow ring when hovered */}
      {hovered && (
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[radius * 1.2, radius * 1.4, 32]} />
          <meshBasicMaterial
            color={0xffd700}
            transparent
            opacity={0.4}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}
    </group>
  );
}

export default function OceanScene({
  azimuth = 180,
  exposure = 0.9,
  cycleSpeed = 0.1,
}) {
  const { gl, scene, camera } = useThree();
  const sun = useMemo(() => new THREE.Vector3(), []);
  const pmremGenerator = useMemo(() => new THREE.PMREMGenerator(gl), [gl]);
  const envScene = useMemo(() => new THREE.Scene(), []);
  const sunMeshRef = useRef();

  const [waterNormals, setWaterNormals] = useState(null);

  const [polarLimits, setPolarLimits] = useState({
    minPolarAngle: Math.PI * 0.46,
    maxPolarAngle: Math.PI * 0.58,
  });

  /* ---------------- Renderer baseline ---------------- */
  useEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = exposure;
    if (gl.outputColorSpace !== undefined) {
      gl.outputColorSpace = THREE.SRGBColorSpace;
    }
  }, [gl, exposure]);

  /* ---------------- Camera baseline ---------------- */
  useEffect(() => {
    camera.fov = 55;
    camera.near = 1;
    camera.far = 20000;
    // Centered (x=0) and zoomed out to max distance (220)
    // Position at max distance with a nice viewing angle looking slightly down at the water
    camera.position.set(0, 45, 215);
    camera.updateProjectionMatrix();
  }, [camera]);

  /* ---------------- load water normals ---------------- */
  useEffect(() => {
    const base = import.meta.env.BASE_URL || "/";
    const url = `${base}textures/waternormals.jpg`;

    const loader = new THREE.TextureLoader();
    loader.load(
      url,
      (tex) => {
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        if ("colorSpace" in tex) tex.colorSpace = THREE.NoColorSpace;
        setWaterNormals(tex);
      },
      undefined,
      (err) => {
        console.error("[OceanScene] FAILED to load water normals:", url, err);
        setWaterNormals(null);
      },
    );
  }, []);

  /* ---------------- Sky ---------------- */
  const sky = useMemo(() => {
    const s = new Sky();
    s.scale.setScalar(10000);
    const u = s.material.uniforms;
    u.turbidity.value = 18;
    u.rayleigh.value = 1.0;
    u.mieCoefficient.value = 0.012;
    u.mieDirectionalG.value = 0.9;
    return s;
  }, []);

  /* ---------------- Water ---------------- */
  const water = useMemo(() => {
    if (!waterNormals) return null;
    const geometry = new THREE.PlaneGeometry(10000, 10000);
    const w = new Water(geometry, {
      textureWidth: 1024,
      textureHeight: 1024,
      waterNormals,
      sunDirection: new THREE.Vector3(),
      sunColor: 0xffc88a,
      waterColor: 0x06293d,
      distortionScale: 3.4,
      fog: false,
    });
    w.rotation.x = -Math.PI / 2;
    if (w.material?.uniforms?.size) w.material.uniforms.size.value = 1.1;
    return w;
  }, [waterNormals]);

  /* ---------------- mount scene ---------------- */
  useEffect(() => {
    scene.add(sky);
    if (water) scene.add(water);

    const bg = new THREE.Color("#101a33");
    scene.background = bg;
    scene.fog = new THREE.FogExp2(bg, 0.000035);

    return () => {
      scene.remove(sky);
      if (water) {
        scene.remove(water);
        water.geometry?.dispose?.();
        water.material?.dispose?.();
      }
      scene.background = null;
      scene.fog = null;
      pmremGenerator.dispose();
      scene.environment = null;
    };
  }, [scene, sky, water, pmremGenerator]);

  /* ---------------- sun position + environment (initial) ---------------- */
  useEffect(() => {
    if (!water) return;
    const phi = THREE.MathUtils.degToRad(90 - 7);
    const theta = THREE.MathUtils.degToRad(azimuth);
    sun.setFromSphericalCoords(1, phi, theta);

    sky.material.uniforms.sunPosition.value.copy(sun);
    water.material.uniforms.sunDirection.value.copy(sun).normalize();

    envScene.add(sky);
    const rt = pmremGenerator.fromScene(envScene);
    envScene.remove(sky);
    scene.environment = rt.texture;

    if (sunMeshRef.current) {
      sunMeshRef.current.position.copy(sun.clone().multiplyScalar(4000));
    }

    return () => rt.dispose();
  }, [water, azimuth, sun, sky, pmremGenerator, envScene, scene]);

  /* ---------------- animate water + sunrise/sunset cycle ---------------- */
  useFrame(({ clock }) => {
    if (!water) return;
    water.material.uniforms.time.value += 1 / 60;

    const time = clock.getElapsedTime() * cycleSpeed;
    const elevation = Math.sin(time) * 8.5 + 6.5;

    const phi = THREE.MathUtils.degToRad(90 - elevation);
    const theta = THREE.MathUtils.degToRad(azimuth);
    sun.setFromSphericalCoords(1, phi, theta);

    sky.material.uniforms.sunPosition.value.copy(sun);
    water.material.uniforms.sunDirection.value.copy(sun).normalize();

    const t = Math.max(0, Math.min(1, (elevation + 2) / 17));

    sky.material.uniforms.turbidity.value = 20 - t * 10;
    sky.material.uniforms.rayleigh.value = 0.5 + t * 2.5;
    sky.material.uniforms.mieCoefficient.value = 0.02 - t * 0.015;
    sky.material.uniforms.mieDirectionalG.value = 0.95 - t * 0.1;

    if (sunMeshRef.current) {
      sunMeshRef.current.position.copy(sun.clone().multiplyScalar(4000));

      const sunColor = new THREE.Color();
      if (t < 0.3) {
        sunColor.setHSL(0.02 + t * 0.1, 1.0, 0.5 + t * 0.3);
      } else if (t < 0.6) {
        sunColor.setHSL(0.08 + (t - 0.3) * 0.05, 0.95, 0.6 + t * 0.2);
      } else {
        sunColor.setHSL(0.12, 0.8 - (t - 0.6) * 0.5, 0.7 + t * 0.15);
      }
      sunMeshRef.current.material.color.copy(sunColor);
    }

    const waterSunColor = new THREE.Color();
    if (t < 0.3) {
      waterSunColor.setHSL(0.05, 0.9, 0.5 + t * 0.3);
    } else {
      waterSunColor.setHSL(0.1, 0.7, 0.6 + t * 0.2);
    }
    water.material.uniforms.sunColor.value.copy(waterSunColor);

    const waterBaseColor = new THREE.Color();
    waterBaseColor.setHSL(0.55, 0.6 + t * 0.2, 0.08 + t * 0.1);
    water.material.uniforms.waterColor.value.copy(waterBaseColor);

    gl.toneMappingExposure = 0.3 + t * 0.7;

    const bgColor = new THREE.Color();
    if (t < 0.2) {
      bgColor.setHSL(0.7, 0.4, 0.05 + t * 0.1);
    } else if (t < 0.5) {
      bgColor.setHSL(0.6 - (t - 0.2) * 0.3, 0.5, 0.1 + t * 0.15);
    } else {
      bgColor.setHSL(0.55, 0.4, 0.15 + t * 0.1);
    }
    scene.background = bgColor;
  });

  /* ---------------- compute polar limits ---------------- */
  useEffect(() => {
    const target = new THREE.Vector3(0, 6, 0);
    const v = camera.position.clone().sub(target);
    const spherical = new THREE.Spherical();
    spherical.setFromVector3(v);

    const initialPolar = spherical.phi;
    const allowedUpRange = Math.PI * 0.12;

    const minPolar = Math.max(0.001, initialPolar - allowedUpRange);
    const maxPolar = Math.min(Math.PI - 0.001, initialPolar);

    setPolarLimits({
      minPolarAngle: minPolar,
      maxPolarAngle: maxPolar,
    });

  }, [camera]);

  return (
    <>
      <OrbitControls
        target={[0, 6, 0]}
        enablePan={false}
        enableZoom={false}
        enableDamping
        dampingFactor={0.06}
        minAzimuthAngle={-Math.PI / 5}
        maxAzimuthAngle={Math.PI / 5}
        minPolarAngle={polarLimits.minPolarAngle}
        maxPolarAngle={polarLimits.maxPolarAngle}
      />

      <mesh ref={sunMeshRef}>
        <sphereGeometry args={[65, 24, 18]} />
        <meshBasicMaterial color={0xffc88a} toneMapped={false} />
      </mesh>

      {/* 4 Interactive Floating Spheres */}
      <FloatingSphere
        position={[-100, 15, 60]}
        radius={12}
        speed={0.8}
        offset={0}
        label="Resume"
        color={0x4a9eff}
        panelId="resume"
      />
      <FloatingSphere
        position={[100, 18, 55]}
        radius={14}
        speed={0.9}
        offset={1.5}
        label="Work Experience"
        color={0xff6b6b}
        panelId="experience"
      />
      <FloatingSphere
        position={[-85, 12, -50]}
        radius={11}
        speed={0.7}
        offset={3.0}
        label="About Me"
        color={0x6bcb77}
        panelId="about"
      />
      <FloatingSphere
        position={[90, 16, -45]}
        radius={13}
        speed={0.85}
        offset={4.5}
        label="Interests"
        color={0xffd93d}
        panelId="interests"
      />
    </>
  );
}
