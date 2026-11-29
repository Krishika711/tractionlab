import React, { useRef, useEffect, useState, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { PerspectiveCamera, Environment } from '@react-three/drei';
import { SculpturalOrb } from './SculpturalOrb';
import { FallbackScene } from './FallbackScene';

function checkWebGLSupport(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch (e) {
    return false;
  }
}

interface SceneProps {
  reducedMotion?: boolean;
}

export const Hero3DScene: React.FC<SceneProps> = ({ reducedMotion = false }) => {
  const [hasWebGL, setHasWebGL] = useState<boolean>(true);
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const mouse = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  useEffect(() => {
    setHasWebGL(checkWebGLSupport());

    const handleMouseMove = (e: MouseEvent) => {
      // Normalize mouse coordinates between -1 and 1
      mouse.current = {
        x: (e.clientX / window.innerWidth) * 2 - 1,
        y: -(e.clientY / window.innerHeight) * 2 + 1,
      };
    };

    const handleScroll = () => {
      const scrolled = window.scrollY;
      const maxScroll = window.innerHeight * 1.5;
      const progress = Math.min(1, Math.max(0, scrolled / maxScroll));
      setScrollProgress(progress);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  if (!hasWebGL || reducedMotion) {
    return <FallbackScene />;
  }

  return (
    <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
      <Suspense fallback={<FallbackScene />}>
        <Canvas
          dpr={[1, 1.75]} // Cap DPR for performance
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
          }}
          className="w-full h-full"
        >
          <PerspectiveCamera makeDefault position={[0, 0, 5.8]} fov={50} />

          {/* Environment map for physically-based reflections on the orb */}
          <Environment preset="city" />

          {/* Cinematic Orb Lighting */}
          {/* Very dark ambient — the orb relies on PBR reflections */}
          <ambientLight intensity={0.12} />
          {/* Key white spot from upper-right for primary specular */}
          <pointLight position={[4, 5, 3]} intensity={3.5} color="#FFFFFF" />
          {/* Cyan underlight — creates the turquoise aperture glow */}
          <pointLight position={[0, -3, 2.5]} intensity={2.0} color="#06B6D4" />
          {/* Violet/indigo fill from behind-left for iridescent rim */}
          <pointLight position={[-4, 2, -2]} intensity={2.2} color="#7C3AED" />
          {/* Soft platinum overhead */}
          <spotLight position={[0, 7, 1]} intensity={4.0} color="#E4E4E7" angle={0.4} penumbra={0.8} />

          {/* Sculptural Glossy Orb — wintr.r inspired */}
          <SculpturalOrb mouse={mouse} scrollProgress={scrollProgress} />
        </Canvas>
      </Suspense>
    </div>
  );
};
