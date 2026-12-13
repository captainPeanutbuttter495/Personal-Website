// src/planets/comp-584/EndIsland.jsx
// The floating End island, built from blocks: end stone, obsidian pillars
// with a glowing crystal on each, chorus plants, and the exit portal with the
// dragon egg in the middle. Where each block goes is worked out in
// islandLayout.js.
import { useFrame } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import {
  createBedrockTexture,
  createChorusFlowerTexture,
  createChorusTexture,
  createEndStoneTexture,
  createObsidianTexture,
  createPortalTexture,
} from "./blockTextures";
import { buildIsland } from "./islandLayout";
import {
  CRYSTAL_BOB,
  CRYSTAL_COLOR,
  CRYSTAL_GLOW,
  CRYSTAL_LIGHT_INTENSITY,
  CRYSTAL_LIGHT_REACH,
  CRYSTAL_SPIN_SPEED,
  ISLAND_TURN_SPEED,
} from "./tuning";

// The dragon egg, as stacked slabs: width, height, and how far above the
// egg's base the slab's middle is. Bottom to top.
const EGG_SLABS = [
  { width: 0.6, height: 0.2, centre: 0.1 },
  { width: 0.85, height: 0.4, centre: 0.4 },
  { width: 0.65, height: 0.25, centre: 0.725 },
  { width: 0.4, height: 0.2, centre: 0.95 },
];

// Brighter than white, so the bloom picks it up.
const CRYSTAL_CORE_COLOR = new THREE.Color(CRYSTAL_COLOR).multiplyScalar(
  CRYSTAL_GLOW,
);
// Stands a crystal's cubes on a corner.
const ON_CORNER = Math.PI / 4;

// Reused for every block, so placing them allocates nothing.
const placer = new THREE.Object3D();
const tint = new THREE.Color();

/**
 * Every block of one kind, drawn in a single call. The material is passed as
 * the child.
 *
 * @param {Array} props.blocks - [{ x, y, z, shade }]; shade darkens or
 *   lightens the block, so repeats of the same texture do not look identical
 * @param {Array} props.size - [width, height, depth] of one block
 */
function Blocks({ blocks, size = [1, 1, 1], children }) {
  const ref = useRef();

  useLayoutEffect(() => {
    const mesh = ref.current;
    blocks.forEach((block, i) => {
      placer.position.set(block.x, block.y, block.z);
      placer.updateMatrix();
      mesh.setMatrixAt(i, placer.matrix);
      mesh.setColorAt(i, tint.setScalar(block.shade));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [blocks]);

  if (blocks.length === 0) return null;

  return (
    <instancedMesh
      ref={ref}
      args={[undefined, undefined, blocks.length]}
      frustumCulled={false}
    >
      <boxGeometry args={size} />
      {children}
    </instancedMesh>
  );
}

/** An end crystal: a bright core inside two glass cubes turning on a corner. */
function Crystal({ position, phase, still }) {
  const groupRef = useRef();
  const coreRef = useRef();
  const innerRef = useRef();
  const outerRef = useRef();

  useFrame(({ clock }) => {
    if (still) return;
    const time = clock.elapsedTime * CRYSTAL_SPIN_SPEED + phase;
    groupRef.current.position.y = position[1] + Math.sin(time * 1.3) * CRYSTAL_BOB;
    coreRef.current.rotation.y = time * 2;
    innerRef.current.rotation.y = -time * 1.4;
    outerRef.current.rotation.y = time;
  });

  return (
    <group ref={groupRef} position={position}>
      <mesh ref={coreRef} rotation={[ON_CORNER, 0, ON_CORNER]}>
        <boxGeometry args={[0.6, 0.6, 0.6]} />
        <meshBasicMaterial color={CRYSTAL_CORE_COLOR} toneMapped={false} />
      </mesh>

      <mesh ref={innerRef} rotation={[ON_CORNER, 0, ON_CORNER]}>
        <boxGeometry args={[1.05, 1.05, 1.05]} />
        <CrystalGlass opacity={0.32} />
      </mesh>

      <mesh ref={outerRef} rotation={[ON_CORNER, 0, ON_CORNER]}>
        <boxGeometry args={[1.5, 1.5, 1.5]} />
        <CrystalGlass opacity={0.2} />
      </mesh>

      <pointLight
        color={CRYSTAL_COLOR}
        intensity={CRYSTAL_LIGHT_INTENSITY}
        distance={CRYSTAL_LIGHT_REACH}
      />
    </group>
  );
}

function CrystalGlass({ opacity }) {
  return (
    <meshStandardMaterial
      color="#FFD6F5"
      emissive={CRYSTAL_COLOR}
      emissiveIntensity={0.7}
      roughness={0.15}
      transparent
      opacity={opacity}
      depthWrite={false}
      side={THREE.DoubleSide}
    />
  );
}

/** The dragon egg on the portal's pillar. */
function DragonEgg({ base, map }) {
  return (
    <>
      {EGG_SLABS.map(({ width, height, centre }) => (
        <mesh key={centre} position={[0, base + centre, 0]}>
          <boxGeometry args={[width, height, width]} />
          <meshStandardMaterial map={map} roughness={0.5} />
        </mesh>
      ))}
    </>
  );
}

/**
 * @param {boolean} props.still - hold everything still (reduced motion)
 */
export default function EndIsland({ still = false }) {
  const groupRef = useRef();
  const island = useMemo(() => buildIsland(), []);

  const textures = useMemo(
    () => ({
      endStone: createEndStoneTexture(),
      obsidian: createObsidianTexture(),
      bedrock: createBedrockTexture(),
      chorus: createChorusTexture(),
      chorusFlower: createChorusFlowerTexture(),
      portal: createPortalTexture(),
    }),
    [],
  );

  useEffect(
    () => () => Object.values(textures).forEach((texture) => texture.dispose()),
    [textures],
  );

  useFrame((_, delta) => {
    if (still || !groupRef.current) return;
    groupRef.current.rotation.y += delta * ISLAND_TURN_SPEED;
  });

  return (
    <group ref={groupRef}>
      <Blocks blocks={island.endStone}>
        <meshStandardMaterial map={textures.endStone} roughness={1} />
      </Blocks>

      <Blocks blocks={island.obsidian}>
        <meshStandardMaterial
          map={textures.obsidian}
          roughness={0.45}
          metalness={0.1}
        />
      </Blocks>

      <Blocks blocks={island.bedrock}>
        <meshStandardMaterial map={textures.bedrock} roughness={1} />
      </Blocks>

      <Blocks blocks={island.chorusStems} size={[0.75, 1, 0.75]}>
        <meshStandardMaterial map={textures.chorus} roughness={1} />
      </Blocks>

      <Blocks blocks={island.chorusFlowers}>
        <meshStandardMaterial map={textures.chorusFlower} roughness={1} />
      </Blocks>

      {/* The pool inside the portal's rim, faintly lit from within. */}
      <Blocks blocks={island.portalPool} size={[1, 0.14, 1]}>
        <meshStandardMaterial
          map={textures.portal}
          emissiveMap={textures.portal}
          emissive="#ffffff"
          emissiveIntensity={1.4}
          roughness={0.3}
        />
      </Blocks>

      <DragonEgg base={island.eggBase} map={textures.obsidian} />

      {island.crystals.map((crystal, i) => (
        <Crystal
          key={i}
          position={crystal.position}
          phase={crystal.phase}
          still={still}
        />
      ))}
    </group>
  );
}
