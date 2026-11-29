import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface SculpturalOrbProps {
  mouse: React.MutableRefObject<{ x: number; y: number }>;
  scrollProgress?: number;
}

export const SculpturalOrb = ({ mouse, scrollProgress = 0 }: SculpturalOrbProps) => {
  const rootRef = useRef<THREE.Group>(null);
  const mainShellRef = useRef<THREE.Mesh>(null);
  const upperShellRef = useRef<THREE.Mesh>(null);
  const crescentRef = useRef<THREE.Mesh>(null);
  const innerCoreRef = useRef<THREE.Mesh>(null);
  const baseRingRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();

    if (rootRef.current) {
      // Smooth cursor parallax
      const targetRotX = mouse.current.y * 0.22;
      const targetRotY = mouse.current.x * 0.28;
      rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, targetRotX, 0.04);
      rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, targetRotY, 0.04);

      // Gentle float & scroll depth transition
      rootRef.current.position.y = Math.sin(t * 0.7) * 0.08 - scrollProgress * 1.6;
      rootRef.current.position.z = -scrollProgress * 2.2;
    }

    if (mainShellRef.current) {
      mainShellRef.current.rotation.y += delta * 0.08;
    }
    if (upperShellRef.current) {
      upperShellRef.current.rotation.y += delta * 0.06;
      upperShellRef.current.rotation.z = Math.sin(t * 0.5) * 0.04 + 0.35;
    }
    if (crescentRef.current) {
      crescentRef.current.position.y = 0.95 + Math.sin(t * 0.9 + 1) * 0.06;
      crescentRef.current.rotation.z = -0.55 + Math.cos(t * 0.6) * 0.03;
    }
    if (innerCoreRef.current) {
      innerCoreRef.current.rotation.y -= delta * 0.25;
      innerCoreRef.current.rotation.x += delta * 0.15;
    }
    if (baseRingRef.current) {
      baseRingRef.current.rotation.z += delta * 0.12;
    }
  });

  return (
    <group ref={rootRef} position={[1.6, 0.0, 0]} scale={1.25}>
      {/* Primary Glossy Obsidian Shell with Optical Iridescence */}
      <mesh ref={mainShellRef} rotation={[0.2, -0.4, 0.1]}>
        <sphereGeometry args={[1.65, 96, 96, 0, Math.PI * 1.62, 0.18, Math.PI * 0.85]} />
        <meshPhysicalMaterial
          color="#050507"
          metalness={0.85}
          roughness={0.07}
          clearcoat={1.0}
          clearcoatRoughness={0.03}
          iridescence={1.0}
          iridescenceIOR={1.75}
          iridescenceThicknessRange={[200, 650]}
          envMapIntensity={2.4}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Secondary Overlapping Sculpted Shell (Creates the sleek sliced crease) */}
      <mesh ref={upperShellRef} position={[-0.08, 0.08, 0.06]} rotation={[-0.35, 0.5, 0.35]}>
        <sphereGeometry args={[1.72, 96, 96, 0.3, Math.PI * 1.35, 0.12, Math.PI * 0.72]} />
        <meshPhysicalMaterial
          color="#07070A"
          metalness={0.9}
          roughness={0.06}
          clearcoat={1.0}
          clearcoatRoughness={0.02}
          iridescence={1.0}
          iridescenceIOR={1.9}
          iridescenceThicknessRange={[140, 580]}
          envMapIntensity={2.8}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Detached Upper-Left Chrome/Obsidian Crescent Shard */}
      <mesh ref={crescentRef} position={[-1.42, 0.95, 0.25]} rotation={[0.4, 0.6, -0.55]}>
        <torusGeometry args={[0.48, 0.09, 32, 64, Math.PI * 0.78]} />
        <meshPhysicalMaterial
          color="#18181B"
          metalness={0.98}
          roughness={0.05}
          clearcoat={1.0}
          iridescence={0.85}
          iridescenceIOR={1.6}
          envMapIntensity={3.2}
        />
      </mesh>

      {/* Inner Luminous Prism Core (Peeking through the top aperture) */}
      <mesh ref={innerCoreRef} position={[0, 0.28, -0.05]}>
        <sphereGeometry args={[1.28, 64, 64]} />
        <meshPhysicalMaterial
          color="#09090B"
          metalness={0.95}
          roughness={0.04}
          emissive="#4F46E5"
          emissiveIntensity={0.45}
          iridescence={1.0}
          iridescenceIOR={2.1}
          iridescenceThicknessRange={[250, 750]}
          envMapIntensity={2.5}
        />
      </mesh>

      {/* Subtle Cyan-Violet Rim Glow Accent inside the Aperture */}
      <mesh position={[-0.05, 1.32, 0.18]} rotation={[Math.PI / 2.4, 0.2, 0]}>
        <torusGeometry args={[0.58, 0.045, 24, 64, Math.PI * 0.9]} />
        <meshStandardMaterial
          color="#E0E7FF"
          emissive="#6366F1"
          emissiveIntensity={2.2}
          roughness={0.1}
          metalness={0.8}
        />
      </mesh>

      {/* Delicate Thin Silver Base Ring */}
      <mesh ref={baseRingRef} position={[0, -1.58, 0]} rotation={[Math.PI / 2.1, 0, 0]}>
        <torusGeometry args={[1.38, 0.008, 16, 128]} />
        <meshStandardMaterial
          color="#E4E4E7"
          metalness={1.0}
          roughness={0.05}
          emissive="#A1A1AA"
          emissiveIntensity={0.35}
        />
      </mesh>
    </group>
  );
};
