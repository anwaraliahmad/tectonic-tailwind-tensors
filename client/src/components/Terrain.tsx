import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useTexture } from "@react-three/drei";

interface TerrainProps {
  latitude: number;
  longitude: number;
  depth: number;
}

export function Terrain({ latitude, longitude, depth }: TerrainProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  // Try to load textures if available
  let grassTexture;
  try {
    grassTexture = useTexture("/textures/grass.png");
    grassTexture.wrapS = grassTexture.wrapT = THREE.RepeatWrapping;
    grassTexture.repeat.set(10, 10);
  } catch (e) {
    grassTexture = null;
  }

  // Generate realistic terrain with elevation based on noise
  const geometry = useMemo(() => {
    const size = 100;
    const segments = 64;
    const geo = new THREE.PlaneGeometry(size, size, segments, segments);
    
    const positions = geo.attributes.position.array;
    
    // Add realistic elevation using simplex-like noise approximation
    for (let i = 0; i < positions.length; i += 3) {
      const x = positions[i];
      const z = positions[i + 1];
      
      // Multi-octave noise for realistic terrain
      let elevation = 0;
      elevation += Math.sin(x * 0.1) * 2;
      elevation += Math.cos(z * 0.1) * 2;
      elevation += Math.sin(x * 0.3 + z * 0.2) * 1;
      elevation += Math.cos(x * 0.5 - z * 0.3) * 0.5;
      
      // Add some variation based on earthquake location
      const latFactor = (latitude % 10) / 10;
      const lonFactor = (longitude % 10) / 10;
      elevation += Math.sin(x * latFactor * 0.2) * latFactor * 3;
      elevation += Math.cos(z * lonFactor * 0.2) * lonFactor * 3;
      
      positions[i + 2] = elevation;
    }
    
    geo.computeVertexNormals();
    return geo;
  }, [latitude, longitude]);

  // Subtle animation
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = -Math.PI / 2 + Math.sin(state.clock.elapsedTime * 0.1) * 0.01;
    }
  });

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, 0, 0]}
      receiveShadow
    >
      <meshStandardMaterial
        color={grassTexture ? "#ffffff" : "#2d5016"}
        map={grassTexture || undefined}
        roughness={0.8}
        metalness={0.1}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}
