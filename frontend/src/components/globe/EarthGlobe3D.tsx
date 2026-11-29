import React, { useEffect, useMemo, useRef, useState, Suspense } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { GEO_DATA } from '../../api/geoAdapter';
import earthSatelliteImg from '../../assets/earth-satellite.jpg';
import {
  COUNTRY_GEO_POINTS,
  GLOBE_CONNECTIONS,
  createEarthCanvasTextures,
  latLonToVector3,
} from './earthGeometryData';

export type GlobeVisualMode = 'atmospheric' | 'tactical';

interface EarthGlobe3DProps {
  selectedCode: string;
  hoveredCode: string | null;
  onSelectCountry: (code: string) => void;
  onHoverCountry: (code: string | null) => void;
  mode: GlobeVisualMode;
  autoRotate: boolean;
}

const GLOBE_RADIUS = 1.42;
const CAMERA_DISTANCE = 5.1;

function checkWebGLSupport(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

interface GlobeSceneContentProps extends EarthGlobe3DProps {
  isUserDraggingRef: React.MutableRefObject<boolean>;
}

const AtmosphereHalo: React.FC<{ mode: GlobeVisualMode }> = ({ mode }) => {
  const shaderMat = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        glowColor: {
          value: new THREE.Color(mode === 'atmospheric' ? '#D4A359' : '#C59341'),
        },
        intensity: { value: mode === 'atmospheric' ? 0.85 : 0.65 },
      },
      vertexShader: `
        varying vec3 vNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 glowColor;
        uniform float intensity;
        varying vec3 vNormal;
        void main() {
          float fresnel = pow(0.66 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.2);
          gl_FragColor = vec4(glowColor, 1.0) * fresnel * intensity;
        }
      `,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    });
  }, [mode]);

  useEffect(() => {
    return () => {
      shaderMat.dispose();
    };
  }, [shaderMat]);

  return (
    <mesh material={shaderMat}>
      <sphereGeometry args={[GLOBE_RADIUS * 1.13, 64, 64]} />
    </mesh>
  );
};

const GraticuleGrid: React.FC<{ mode: GlobeVisualMode }> = ({ mode }) => {
  const gridObject = useMemo(() => {
    const points: THREE.Vector3[] = [];
    const r = GLOBE_RADIUS + 0.008;

    for (let lat = -60; lat <= 60; lat += 20) {
      const segs = 72;
      for (let i = 0; i < segs; i++) {
        const lon1 = (i / segs) * 360 - 180;
        const lon2 = ((i + 1) / segs) * 360 - 180;
        points.push(latLonToVector3(lat, lon1, r));
        points.push(latLonToVector3(lat, lon2, r));
      }
    }

    for (let lon = -180; lon < 180; lon += 30) {
      const segs = 48;
      for (let i = 0; i < segs; i++) {
        const lat1 = (i / segs) * 180 - 90;
        const lat2 = ((i + 1) / segs) * 180 - 90;
        points.push(latLonToVector3(lat1, lon, r));
        points.push(latLonToVector3(lat2, lon, r));
      }
    }

    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const material = new THREE.LineBasicMaterial({
      color: mode === 'atmospheric' ? '#BAE6FD' : '#E4E4E7',
      transparent: true,
      opacity: mode === 'atmospheric' ? 0.1 : 0.18,
    });
    return new THREE.LineSegments(geometry, material);
  }, [mode]);

  useEffect(() => {
    return () => {
      gridObject.geometry.dispose();
      (gridObject.material as THREE.Material).dispose();
    };
  }, [gridObject]);

  return <primitive object={gridObject} />;
};

interface ArcData {
  key: string;
  line: THREE.Line;
  curve: THREE.QuadraticBezierCurve3;
  isActive: boolean;
}

const GreatCircleArcs: React.FC<{ selectedCode: string; mode: GlobeVisualMode }> = ({
  selectedCode,
  mode,
}) => {
  const arrowRefs = useRef<Array<THREE.Mesh | null>>([]);

  const arcsData = useMemo(() => {
    const arcs: ArcData[] = [];
    for (const [fromCode, toCode] of GLOBE_CONNECTIONS) {
      const from = COUNTRY_GEO_POINTS[fromCode];
      const to = COUNTRY_GEO_POINTS[toCode];
      if (!from || !to) continue;

      const start = latLonToVector3(from.lat, from.lon, GLOBE_RADIUS + 0.01);
      const end = latLonToVector3(to.lat, to.lon, GLOBE_RADIUS + 0.01);
      const mid = start.clone().add(end).multiplyScalar(0.5);
      const dist = start.distanceTo(end);
      mid.normalize().multiplyScalar(GLOBE_RADIUS + 0.15 + dist * 0.19);

      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      const curvePoints = curve.getPoints(44);
      const geometry = new THREE.BufferGeometry().setFromPoints(curvePoints);

      const isActive = fromCode === selectedCode || toCode === selectedCode;
      const material = new THREE.LineBasicMaterial({
        color: isActive ? '#C59341' : mode === 'atmospheric' ? '#D4A359' : '#B88B4A',
        transparent: true,
        opacity: isActive ? 0.88 : 0.34,
      });

      arcs.push({
        key: `${fromCode}-${toCode}`,
        line: new THREE.Line(geometry, material),
        curve,
        isActive,
      });
    }
    return arcs;
  }, [selectedCode, mode]);

  useEffect(() => {
    return () => {
      arcsData.forEach((arc) => {
        arc.line.geometry.dispose();
        (arc.line.material as THREE.Material).dispose();
      });
    };
  }, [arcsData]);

  const upVec = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const tangentVec = useMemo(() => new THREE.Vector3(), []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    arcsData.forEach((arc, idx) => {
      const mesh = arrowRefs.current[idx];
      if (!mesh) return;
      const progress = (t * (arc.isActive ? 0.34 : 0.18) + idx * 0.17) % 1;
      const point = arc.curve.getPoint(progress);
      arc.curve.getTangent(progress, tangentVec).normalize();
      mesh.position.copy(point);
      mesh.quaternion.setFromUnitVectors(upVec, tangentVec);
    });
  });

  return (
    <group>
      {arcsData.map((arc, idx) => (
        <React.Fragment key={arc.key}>
          <primitive object={arc.line} />
          <mesh
            ref={(el) => {
              arrowRefs.current[idx] = el;
            }}
          >
            <coneGeometry args={[arc.isActive ? 0.024 : 0.015, arc.isActive ? 0.072 : 0.045, 8]} />
            <meshBasicMaterial
              color={arc.isActive ? '#C59341' : '#D4A359'}
              transparent
              opacity={arc.isActive ? 0.95 : 0.65}
            />
          </mesh>
        </React.Fragment>
      ))}
    </group>
  );
};

const SpaceStarfield: React.FC = () => {
  const stars = useMemo(() => {
    const count = 380;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const u = ((i * 73) % 1000) / 1000;
      const v = ((i * 197) % 1000) / 1000;
      const theta = u * Math.PI * 2;
      const phi = Math.acos(2 * v - 1);
      const radius = 6.5 + ((i * 31) % 45) * 0.12;
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = radius * Math.cos(phi);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  useEffect(() => {
    return () => stars.dispose();
  }, [stars]);

  return (
    <points geometry={stars}>
      <pointsMaterial color="#E2E8F0" size={0.028} transparent opacity={0.45} sizeAttenuation />
    </points>
  );
};

const GlobeSceneContent: React.FC<GlobeSceneContentProps> = ({
  selectedCode,
  hoveredCode,
  onSelectCountry,
  onHoverCountry,
  mode,
  autoRotate,
  isUserDraggingRef,
}) => {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const orbitRing1Ref = useRef<THREE.Group>(null);
  const orbitRing2Ref = useRef<THREE.Group>(null);
  const { camera } = useThree();

  const targetCameraPosRef = useRef<THREE.Vector3 | null>(null);

  const proceduralTextures = useMemo(() => createEarthCanvasTextures(mode), [mode]);
  const [satelliteTexture, setSatelliteTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    let active = true;
    const loader = new THREE.TextureLoader();
    loader.load(earthSatelliteImg, (tex) => {
      if (!active) {
        tex.dispose();
        return;
      }
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;
      setSatelliteTexture(tex);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      proceduralTextures.colorMap.dispose();
      proceduralTextures.emissiveMap.dispose();
    };
  }, [proceduralTextures]);

  useEffect(() => {
    const geo = COUNTRY_GEO_POINTS[selectedCode];
    if (!geo) return;
    const surfaceDir = latLonToVector3(geo.lat, geo.lon, 1).normalize();
    targetCameraPosRef.current = surfaceDir.multiplyScalar(CAMERA_DISTANCE);
  }, [selectedCode]);

  useFrame((_, delta) => {
    if (orbitRing1Ref.current) {
      orbitRing1Ref.current.rotation.z += delta * 0.14;
    }
    if (orbitRing2Ref.current) {
      orbitRing2Ref.current.rotation.z -= delta * 0.1;
    }

    if (targetCameraPosRef.current && !isUserDraggingRef.current) {
      camera.position.lerp(targetCameraPosRef.current, Math.min(1, delta * 3.8));
      camera.position.setLength(CAMERA_DISTANCE);
      controlsRef.current?.update();

      if (camera.position.distanceTo(targetCameraPosRef.current) < 0.04) {
        targetCameraPosRef.current = null;
      }
    }
  });

  const activeColorMap =
    mode === 'atmospheric' && satelliteTexture
      ? satelliteTexture
      : proceduralTextures.colorMap;

  const markerNodes = useMemo(() => {
    const up = new THREE.Vector3(0, 1, 0);
    return Object.keys(GEO_DATA)
      .map((code) => {
        const geo = COUNTRY_GEO_POINTS[code];
        const info = GEO_DATA[code];
        if (!geo || !info) return null;

        const pos = latLonToVector3(geo.lat, geo.lon, GLOBE_RADIUS + 0.012);
        const normal = pos.clone().normalize();
        const quaternion = new THREE.Quaternion().setFromUnitVectors(up, normal);

        const spikeHeight =
          info.market_opportunity === 'Very High'
            ? 0.33
            : info.market_opportunity === 'High'
            ? 0.24
            : 0.16;

        return { code, pos, quaternion, spikeHeight };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);
  }, []);

  return (
    <>
      <PerspectiveCamera makeDefault position={[0.4, 1.3, CAMERA_DISTANCE - 0.2]} fov={42} />

      <ambientLight intensity={mode === 'atmospheric' ? 0.55 : 0.72} color="#F8FAFC" />
      <directionalLight
        position={[5, 2.5, 4]}
        intensity={mode === 'atmospheric' ? 2.4 : 1.4}
        color="#FFFFFF"
      />
      <pointLight
        position={[-5, -2, -4]}
        intensity={mode === 'atmospheric' ? 1.3 : 0.85}
        color="#D4A359"
      />
      <pointLight position={[0, 4, -3]} intensity={0.75} color="#C59341" />

      <SpaceStarfield />

      {/* Main Earth Sphere */}
      <mesh>
        <sphereGeometry args={[GLOBE_RADIUS, 64, 64]} />
        <meshStandardMaterial
          map={activeColorMap}
          emissiveMap={proceduralTextures.emissiveMap}
          emissive={mode === 'atmospheric' ? '#C59341' : '#D4A359'}
          emissiveIntensity={mode === 'atmospheric' ? 0.35 : 0.25}
          roughness={mode === 'atmospheric' ? 0.72 : 0.8}
          metalness={mode === 'atmospheric' ? 0.12 : 0.28}
        />
      </mesh>

      <GraticuleGrid mode={mode} />
      <AtmosphereHalo mode={mode} />

      {/* Tilted Orbital Rings */}
      <group rotation={[0.45, 0.2, 0.32]}>
        <group ref={orbitRing1Ref}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[GLOBE_RADIUS * 1.27, 0.0045, 12, 120]} />
            <meshBasicMaterial color="#D4A359" transparent opacity={0.34} />
          </mesh>
          <mesh position={[GLOBE_RADIUS * 1.27, 0, 0]}>
            <sphereGeometry args={[0.024, 12, 12]} />
            <meshBasicMaterial color="#FAF7F2" />
          </mesh>
        </group>
      </group>

      <group rotation={[-0.38, -0.4, -0.26]}>
        <group ref={orbitRing2Ref}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[GLOBE_RADIUS * 1.37, 0.0038, 12, 120]} />
            <meshBasicMaterial color="#FAF7F2" transparent opacity={0.16} />
          </mesh>
          <mesh position={[-GLOBE_RADIUS * 1.37, 0, 0]}>
            <sphereGeometry args={[0.022, 12, 12]} />
            <meshBasicMaterial color="#C59341" />
          </mesh>
        </group>
      </group>

      <GreatCircleArcs selectedCode={selectedCode} mode={mode} />

      {/* Interactive Country Hotspot Spikes */}
      {markerNodes.map(({ code, pos, quaternion, spikeHeight }) => {
        const isSelected = code === selectedCode;
        const isHovered = code === hoveredCode;
        const accentColor = isSelected
          ? '#C59341'
          : isHovered
          ? '#FAF7F2'
          : '#D4A359';

        return (
          <group key={code} position={pos} quaternion={quaternion}>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[isSelected ? 0.046 : 0.028, isSelected ? 0.078 : 0.045, 24]} />
              <meshBasicMaterial
                color={accentColor}
                side={THREE.DoubleSide}
                transparent
                opacity={isSelected ? 0.95 : 0.72}
              />
            </mesh>

            <mesh
              position={[0, spikeHeight / 2, 0]}
              onClick={(e) => {
                e.stopPropagation();
                onSelectCountry(code);
              }}
              onPointerOver={(e) => {
                e.stopPropagation();
                document.body.style.cursor = 'pointer';
                onHoverCountry(code);
              }}
              onPointerOut={() => {
                document.body.style.cursor = 'auto';
                onHoverCountry(null);
              }}
            >
              <cylinderGeometry args={[0.008, 0.017, spikeHeight, 10]} />
              <meshBasicMaterial
                color={accentColor}
                transparent
                opacity={isSelected || isHovered ? 0.96 : 0.75}
              />
            </mesh>

            <mesh
              position={[0, spikeHeight, 0]}
              onClick={(e) => {
                e.stopPropagation();
                onSelectCountry(code);
              }}
              onPointerOver={(e) => {
                e.stopPropagation();
                document.body.style.cursor = 'pointer';
                onHoverCountry(code);
              }}
              onPointerOut={() => {
                document.body.style.cursor = 'auto';
                onHoverCountry(null);
              }}
            >
              <sphereGeometry args={[isSelected || isHovered ? 0.036 : 0.024, 14, 14]} />
              <meshBasicMaterial color={isSelected ? '#FFFFFF' : accentColor} />
            </mesh>
          </group>
        );
      })}

      <OrbitControls
        ref={controlsRef}
        enableZoom={false}
        enablePan={false}
        rotateSpeed={0.58}
        enableDamping
        dampingFactor={0.07}
        autoRotate={autoRotate && !isUserDraggingRef.current}
        autoRotateSpeed={0.52}
        onStart={() => {
          isUserDraggingRef.current = true;
          targetCameraPosRef.current = null;
        }}
        onEnd={() => {
          isUserDraggingRef.current = false;
        }}
      />
    </>
  );
};

const FallbackGlobe: React.FC<{ selectedCode: string }> = ({ selectedCode }) => {
  const info = GEO_DATA[selectedCode];
  return (
    <div className="w-full h-full flex items-center justify-center relative">
      <div className="w-64 h-64 rounded-full relative flex items-center justify-center border border-sky-200/35 bg-[radial-gradient(circle_at_35%_30%,rgba(186,230,253,0.22),rgba(10,14,22,0.95)_68%,#04060A)] shadow-[0_0_80px_rgba(186,230,253,0.18)]">
        <div className="absolute inset-3 rounded-full border border-dashed border-white/15 animate-spin-slow" />
        <div className="absolute -inset-5 rounded-full border border-[#FF8A3D]/25 rotate-12" />
        <div className="text-center px-4">
          <div className="text-[10px] font-mono uppercase tracking-widest text-sky-200/80">
            Active Market
          </div>
          <div className="text-lg font-bold text-white mt-1">
            {info?.name || selectedCode}
          </div>
          <div className="text-[11px] font-mono text-white/55 mt-0.5">
            {COUNTRY_GEO_POINTS[selectedCode]?.coordLabel || 'Global Sphere'}
          </div>
        </div>
      </div>
    </div>
  );
};

export const EarthGlobe3D: React.FC<EarthGlobe3DProps> = (props) => {
  const [hasWebGL, setHasWebGL] = useState(true);
  const isUserDraggingRef = useRef(false);

  useEffect(() => {
    setHasWebGL(checkWebGLSupport());
  }, []);

  if (!hasWebGL) {
    return <FallbackGlobe selectedCode={props.selectedCode} />;
  }

  return (
    <div className="w-full h-full relative">
      <Suspense fallback={<FallbackGlobe selectedCode={props.selectedCode} />}>
        <Canvas
          dpr={[1, 1.75]}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          className="w-full h-full cursor-grab active:cursor-grabbing"
        >
          <GlobeSceneContent {...props} isUserDraggingRef={isUserDraggingRef} />
        </Canvas>
      </Suspense>
    </div>
  );
};
