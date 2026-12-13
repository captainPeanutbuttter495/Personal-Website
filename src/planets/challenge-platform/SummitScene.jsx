// src/planets/challenge-platform/SummitScene.jsx
import { useRef } from "react";
import { useFrame } from "@react-three/fiber";

/** A glowing wireframe gem with orbiting rings: the prize at the top of the challenge. */
export default function SummitScene({ color = "#FBBF24" }) {
  const gemRef = useRef();
  const ringsRef = useRef();

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (gemRef.current) {
      gemRef.current.rotation.y = t * 0.35;
      gemRef.current.position.y = Math.sin(t * 0.8) * 0.6;
    }
    if (ringsRef.current) {
      ringsRef.current.rotation.z = t * 0.15;
      ringsRef.current.rotation.x = Math.PI / 2.6 + Math.sin(t * 0.3) * 0.1;
    }
  });

  return (
    <>
      <group ref={gemRef}>
        <mesh>
          <icosahedronGeometry args={[6, 1]} />
          <meshBasicMaterial color={color} wireframe toneMapped={false} />
        </mesh>
        <mesh>
          <icosahedronGeometry args={[3.2, 0]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={0.35}
            toneMapped={false}
          />
        </mesh>
      </group>

      <group ref={ringsRef}>
        {[10, 12.5, 15].map((radius, i) => (
          <mesh key={radius}>
            <torusGeometry args={[radius, 0.04, 8, 128]} />
            <meshBasicMaterial
              color={color}
              transparent
              opacity={0.6 - i * 0.15}
              toneMapped={false}
            />
          </mesh>
        ))}
      </group>
    </>
  );
}
