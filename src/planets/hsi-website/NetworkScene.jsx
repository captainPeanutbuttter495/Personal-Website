// src/planets/hsi-website/NetworkScene.jsx
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const NODE_COUNT = 18; // one per institution in the network
const RADIUS = 9;

/** A slowly turning network: a hub in the middle linked to 18 nodes. */
export default function NetworkScene({ color = "#34D399" }) {
  const groupRef = useRef();

  const { nodes, links } = useMemo(() => {
    // Evenly spread points on a sphere (Fibonacci lattice)
    const pts = [];
    for (let i = 0; i < NODE_COUNT; i++) {
      const y = 1 - (i / (NODE_COUNT - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const t = i * 2.39996323;
      pts.push(
        new THREE.Vector3(Math.cos(t) * r, y, Math.sin(t) * r).multiplyScalar(
          RADIUS,
        ),
      );
    }

    // Hub-to-node spokes plus a link from each node to the next one
    const segments = [];
    const hub = new THREE.Vector3();
    pts.forEach((p, i) => {
      segments.push(hub, p);
      segments.push(p, pts[(i + 1) % pts.length]);
    });

    return {
      nodes: pts,
      links: new THREE.BufferGeometry().setFromPoints(segments),
    };
  }, []);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y = clock.elapsedTime * 0.12;
    groupRef.current.rotation.x = Math.sin(clock.elapsedTime * 0.2) * 0.15;
  });

  return (
    <group ref={groupRef}>
      <lineSegments geometry={links}>
        <lineBasicMaterial color={color} transparent opacity={0.25} />
      </lineSegments>

      {/* Hub */}
      <mesh>
        <sphereGeometry args={[1.4, 32, 32]} />
        <meshBasicMaterial color="#ffffff" toneMapped={false} />
      </mesh>

      {nodes.map((p, i) => (
        <mesh key={i} position={p}>
          <sphereGeometry args={[0.45, 16, 16]} />
          <meshBasicMaterial color={color} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}
