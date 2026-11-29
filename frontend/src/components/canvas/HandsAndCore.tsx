import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface HandsAndCoreProps {
  mouse: React.MutableRefObject<{ x: number; y: number }>;
  scrollProgress?: number;
}

// Procedural Articulated Finger Component
function Finger({
  segments,
  basePos,
  rotation,
  isRobotic = false,
  length = 0.5,
  thickness = 0.09,
}: {
  segments: number;
  basePos: [number, number, number];
  rotation: [number, number, number];
  isRobotic?: boolean;
  length?: number;
  thickness?: number;
}) {
  return (
    <group position={basePos} rotation={rotation}>
      {Array.from({ length: segments }).map((_, idx) => {
        const segLen = length * (1 - idx * 0.15);
        const yOffset = idx * (segLen * 0.9);
        const curl = 0.15 + idx * 0.1;

        return (
          <group
            key={idx}
            position={[0, yOffset, 0]}
            rotation={isRobotic ? [curl * 0.9, 0, idx * 0.04] : [curl, 0, 0]}
          >
            {/* Bone segment */}
            <mesh position={[0, segLen / 2, 0]}>
              <cylinderGeometry
                args={[
                  thickness * (1 - idx * 0.18),
                  thickness * (1.1 - idx * 0.18),
                  segLen,
                  isRobotic ? 8 : 16,
                ]}
              />
              <meshStandardMaterial
                color={isRobotic ? '#E4E4E7' : '#1C1C20'}
                metalness={isRobotic ? 0.92 : 0.4}
                roughness={isRobotic ? 0.18 : 0.7}
                envMapIntensity={isRobotic ? 2.5 : 0.8}
              />
            </mesh>

            {/* Knuckle joint */}
            <mesh position={[0, 0, 0]}>
              <sphereGeometry args={[thickness * 1.15, 12, 12]} />
              <meshStandardMaterial
                color={isRobotic ? '#A5B4FC' : '#232429'}
                metalness={isRobotic ? 0.95 : 0.5}
                roughness={isRobotic ? 0.1 : 0.6}
                emissive={isRobotic ? '#6366F1' : '#000000'}
                emissiveIntensity={isRobotic ? 0.4 : 0}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

// Procedural Human Hand (Left side, reaching rightward)
function HumanHand({ groupRef }: { groupRef: React.RefObject<THREE.Group> }) {
  return (
    <group ref={groupRef} position={[-3.6, -0.4, 0]} rotation={[0.2, 0.75, -0.6]}>
      {/* Wrist / Forearm */}
      <mesh position={[-1.2, -0.3, -0.2]} rotation={[0, 0, 0.4]}>
        <cylinderGeometry args={[0.32, 0.38, 1.8, 16]} />
        <meshStandardMaterial
          color="#18181B"
          roughness={0.75}
          metalness={0.3}
        />
      </mesh>

      {/* Palm */}
      <mesh position={[0, 0, 0]} scale={[1.2, 1.4, 0.35]}>
        <boxGeometry args={[0.9, 1.1, 0.7]} />
        <meshStandardMaterial
          color="#27272A"
          roughness={0.65}
          metalness={0.4}
        />
      </mesh>

      {/* Thumb */}
      <Finger
        segments={2}
        basePos={[0.55, -0.2, 0.2]}
        rotation={[-0.4, 0.8, -0.7]}
        length={0.48}
        thickness={0.095}
      />

      {/* Index Finger */}
      <Finger
        segments={3}
        basePos={[0.38, 0.65, 0.05]}
        rotation={[-0.1, 0.15, -0.2]}
        length={0.55}
        thickness={0.085}
      />

      {/* Middle Finger */}
      <Finger
        segments={3}
        basePos={[0.12, 0.72, 0.02]}
        rotation={[-0.1, 0.05, -0.1]}
        length={0.6}
        thickness={0.088}
      />

      {/* Ring Finger */}
      <Finger
        segments={3}
        basePos={[-0.14, 0.66, -0.02]}
        rotation={[-0.15, -0.05, -0.05]}
        length={0.53}
        thickness={0.082}
      />

      {/* Pinky Finger */}
      <Finger
        segments={3}
        basePos={[-0.38, 0.55, -0.05]}
        rotation={[-0.2, -0.15, 0.05]}
        length={0.44}
        thickness={0.075}
      />
    </group>
  );
}

// Procedural Robotic Hand (Right side, reaching leftward)
function RoboticHand({ groupRef }: { groupRef: React.RefObject<THREE.Group> }) {
  return (
    <group ref={groupRef} position={[3.6, 0.3, 0]} rotation={[-0.15, -0.8, 0.55]}>
      {/* Cyber Forearm with hydraulic pistons */}
      <group position={[1.4, -0.4, -0.2]} rotation={[0, 0, -0.35]}>
        <mesh>
          <cylinderGeometry args={[0.3, 0.35, 1.8, 8]} />
          <meshStandardMaterial
            color="#27272A"
            metalness={0.85}
            roughness={0.25}
          />
        </mesh>
        {/* Hydraulic accents */}
        <mesh position={[0.22, 0, 0.15]}>
          <cylinderGeometry args={[0.05, 0.05, 1.6, 8]} />
          <meshStandardMaterial
            color="#E4E4E7"
            metalness={0.98}
            roughness={0.1}
          />
        </mesh>
        <mesh position={[-0.22, 0, -0.15]}>
          <cylinderGeometry args={[0.05, 0.05, 1.6, 8]} />
          <meshStandardMaterial
            color="#A5B4FC"
            metalness={0.9}
            roughness={0.15}
            emissive="#4F46E5"
            emissiveIntensity={0.3}
          />
        </mesh>
      </group>

      {/* Mechanical Palm Chassis */}
      <mesh position={[0, 0, 0]} scale={[1.15, 1.3, 0.4]}>
        <boxGeometry args={[0.95, 1.05, 0.75]} />
        <meshStandardMaterial
          color="#3F3F46"
          metalness={0.92}
          roughness={0.2}
        />
      </mesh>

      {/* Glowing Chassis Plate */}
      <mesh position={[0, 0, 0.22]} scale={[0.8, 0.9, 0.05]}>
        <boxGeometry args={[0.8, 0.9, 0.1]} />
        <meshStandardMaterial
          color="#09090B"
          metalness={0.95}
          roughness={0.1}
          emissive="#6366F1"
          emissiveIntensity={0.25}
        />
      </mesh>

      {/* Robotic Thumb */}
      <Finger
        segments={2}
        basePos={[-0.55, -0.2, 0.2]}
        rotation={[-0.4, -0.8, 0.7]}
        isRobotic
        length={0.5}
        thickness={0.095}
      />

      {/* Robotic Index Finger */}
      <Finger
        segments={3}
        basePos={[-0.38, 0.65, 0.05]}
        rotation={[-0.1, -0.15, 0.2]}
        isRobotic
        length={0.57}
        thickness={0.088}
      />

      {/* Robotic Middle Finger */}
      <Finger
        segments={3}
        basePos={[-0.12, 0.72, 0.02]}
        rotation={[-0.1, -0.05, 0.1]}
        isRobotic
        length={0.62}
        thickness={0.09}
      />

      {/* Robotic Ring Finger */}
      <Finger
        segments={3}
        basePos={[0.14, 0.66, -0.02]}
        rotation={[-0.15, 0.05, 0.05]}
        isRobotic
        length={0.55}
        thickness={0.084}
      />

      {/* Robotic Pinky */}
      <Finger
        segments={3}
        basePos={[0.38, 0.55, -0.05]}
        rotation={[-0.2, 0.15, -0.05]}
        isRobotic
        length={0.46}
        thickness={0.078}
      />
    </group>
  );
}

// Floating Metallic Intelligence Core with Gyroscopic Rings
function IntelligenceCore({ coreRef }: { coreRef: React.RefObject<THREE.Group> }) {
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const ring3Ref = useRef<THREE.Mesh>(null);
  const nucleusRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (ring1Ref.current) ring1Ref.current.rotation.x += delta * 0.9;
    if (ring2Ref.current) ring2Ref.current.rotation.y += delta * 0.7;
    if (ring3Ref.current) ring3Ref.current.rotation.z += delta * 0.5;
    if (nucleusRef.current) {
      nucleusRef.current.rotation.x -= delta * 0.3;
      nucleusRef.current.rotation.y += delta * 0.4;
    }
  });

  return (
    <group ref={coreRef} position={[0, 0.1, 0]}>
      {/* Central Luminous Nucleus */}
      <mesh ref={nucleusRef}>
        <octahedronGeometry args={[0.55, 2]} />
        <meshStandardMaterial
          color="#FFFFFF"
          roughness={0.08}
          metalness={0.96}
          emissive="#A5B4FC"
          emissiveIntensity={0.6}
        />
      </mesh>

      {/* Smoked Glass Faceted Sphere */}
      <mesh>
        <icosahedronGeometry args={[0.85, 1]} />
        <meshPhysicalMaterial
          color="#18181B"
          roughness={0.1}
          metalness={0.2}
          transmission={0.88}
          thickness={0.7}
          transparent
          opacity={0.75}
          wireframe={false}
        />
      </mesh>

      {/* Gyroscopic Chrome Rings */}
      <mesh ref={ring1Ref}>
        <torusGeometry args={[1.2, 0.022, 16, 64]} />
        <meshStandardMaterial
          color="#E4E4E7"
          metalness={0.95}
          roughness={0.1}
        />
      </mesh>

      <mesh ref={ring2Ref} rotation={[Math.PI / 4, 0, 0]}>
        <torusGeometry args={[1.35, 0.02, 16, 64]} />
        <meshStandardMaterial
          color="#A5B4FC"
          metalness={0.92}
          roughness={0.15}
          emissive="#4F46E5"
          emissiveIntensity={0.2}
        />
      </mesh>

      <mesh ref={ring3Ref} rotation={[0, Math.PI / 3, Math.PI / 6]}>
        <torusGeometry args={[1.5, 0.018, 16, 64]} />
        <meshStandardMaterial
          color="#D4D4D8"
          metalness={0.98}
          roughness={0.08}
        />
      </mesh>

      {/* Core Glow Point Light */}
      <pointLight color="#A5B4FC" intensity={2.8} distance={6} decay={2} />
    </group>
  );
}

export const HandsAndCore = ({ mouse, scrollProgress = 0 }: HandsAndCoreProps) => {
  const humanHandRef = useRef<THREE.Group>(null);
  const roboticHandRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Group>(null);
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const time = state.clock.getElapsedTime();

    // Subtle floating breathing effect
    const floatY = Math.sin(time * 1.5) * 0.12;
    const floatX = Math.cos(time * 1.2) * 0.06;

    if (groupRef.current) {
      // Mouse Parallax
      const targetRotX = mouse.current.y * 0.15;
      const targetRotY = mouse.current.x * 0.2;
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetRotX, 0.05);
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetRotY, 0.05);

      // Scroll response (camera perspective shifts subtly as user scrolls)
      groupRef.current.position.y = floatY - scrollProgress * 1.8;
      groupRef.current.position.z = -scrollProgress * 2.5;
    }

    // Hands reaching closer and floating smoothly
    if (humanHandRef.current) {
      humanHandRef.current.position.y = -0.4 + Math.sin(time * 1.8) * 0.08;
      humanHandRef.current.position.x = -3.4 + floatX;
    }

    if (roboticHandRef.current) {
      roboticHandRef.current.position.y = 0.3 + Math.cos(time * 1.6) * 0.08;
      roboticHandRef.current.position.x = 3.4 - floatX;
    }

    if (coreRef.current) {
      coreRef.current.position.y = 0.1 + floatY * 1.4;
    }
  });

  return (
    <group ref={groupRef}>
      <HumanHand groupRef={humanHandRef} />
      <RoboticHand groupRef={roboticHandRef} />
      <IntelligenceCore coreRef={coreRef} />
    </group>
  );
};
