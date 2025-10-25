import { useRef, useMemo, useState, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface TerrainProps {
  latitude: number;
  longitude: number;
  depth: number;
}

export function Terrain({ latitude, longitude, depth }: TerrainProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [texture, setTexture] = useState<THREE.Texture | null>(null);
  
  // Load texture safely
  useEffect(() => {
    const loader = new THREE.TextureLoader();
    loader.load(
      "/textures/grass.png",
      (loadedTexture) => {
        loadedTexture.wrapS = loadedTexture.wrapT = THREE.RepeatWrapping;
        loadedTexture.repeat.set(8, 8);
        setTexture(loadedTexture);
      },
      undefined,
      (error) => {
        console.log("Texture loading failed, using color only", error);
      }
    );
  }, []);

  // Generate more realistic terrain using location-specific characteristics
  const geometry = useMemo(() => {
    const size = 100;
    const segments = 128; // Higher resolution for better detail
    const geo = new THREE.PlaneGeometry(size, size, segments, segments);
    
    const positions = geo.attributes.position.array;
    
    // Use latitude/longitude to seed terrain characteristics
    const latSeed = Math.abs(latitude) % 360;
    const lonSeed = Math.abs(longitude) % 360;
    
    // Determine terrain type based on location
    // This is a simplified heuristic - mountainous regions, tectonic boundaries, etc.
    const isMountainous = depth < 20 && (
      (Math.abs(latitude) > 30 && Math.abs(latitude) < 50) || // Mid-latitude mountain belts
      (latitude > 10 && latitude < 40 && longitude > 70 && longitude < 100) // Himalayas
    );
    const baseAmplitude = isMountainous ? 8 : 3;
    
    for (let i = 0; i < positions.length; i += 3) {
      const x = positions[i];
      const z = positions[i + 1];
      
      // Multi-scale Perlin-like noise approximation
      let elevation = 0;
      
      // Large-scale features (mountains/valleys)
      elevation += Math.sin((x + latSeed) * 0.08) * Math.cos((z + lonSeed) * 0.08) * baseAmplitude;
      elevation += Math.cos((x - lonSeed) * 0.06) * Math.sin((z + latSeed) * 0.06) * baseAmplitude * 0.7;
      
      // Medium-scale features (hills/ridges)
      elevation += Math.sin((x + lonSeed) * 0.15) * Math.cos((z - latSeed) * 0.15) * baseAmplitude * 0.4;
      elevation += Math.cos((x * 0.2 + latSeed * 0.1)) * Math.sin((z * 0.2 + lonSeed * 0.1)) * baseAmplitude * 0.3;
      
      // Small-scale features (details)
      elevation += Math.sin((x + latSeed * 2) * 0.4) * Math.cos((z + lonSeed * 2) * 0.4) * baseAmplitude * 0.15;
      elevation += Math.sin((x * 0.6 - lonSeed)) * Math.cos((z * 0.6 + latSeed)) * baseAmplitude * 0.1;
      
      // Add some semi-random variation based on location
      const localVariation = Math.sin(x * latSeed * 0.01) * Math.cos(z * lonSeed * 0.01);
      elevation += localVariation * baseAmplitude * 0.2;
      
      // Ensure epicenter area is relatively clear
      const distFromCenter = Math.sqrt(x * x + z * z);
      if (distFromCenter < 5) {
        elevation *= (distFromCenter / 5) * 0.3;
      }
      
      positions[i + 2] = elevation;
    }
    
    geo.computeVertexNormals();
    return geo;
  }, [latitude, longitude, depth]);

  // Very subtle animation for realism
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = -Math.PI / 2 + Math.sin(state.clock.elapsedTime * 0.05) * 0.005;
    }
  });

  // Determine terrain color based on location
  const terrainColor = useMemo(() => {
    // Ocean/coastal regions
    if (depth > 100) return "#1a3d2e";
    // Arid regions
    if (Math.abs(latitude) < 30 && depth < 30) return "#8b7355";
    // Temperate regions
    if (Math.abs(latitude) > 30 && Math.abs(latitude) < 60) return "#3d5a2c";
    // Default
    return "#2d5016";
  }, [latitude, depth]);

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, 0, 0]}
      receiveShadow
      castShadow
    >
      <meshStandardMaterial
        color={texture ? "#ffffff" : terrainColor}
        map={texture || undefined}
        roughness={0.85}
        metalness={0.05}
        side={THREE.DoubleSide}
        flatShading={false}
      />
    </mesh>
  );
}
