import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { MomentTensor } from "@shared/types";

interface BeachBallProps {
  momentTensor: MomentTensor;
  position: [number, number, number];
  scale: number;
}

export function BeachBall({ momentTensor, position, scale }: BeachBallProps) {
  const meshRef = useRef<THREE.Mesh>(null);

  // Generate beach ball geometry based on moment tensor
  const { geometry, material } = useMemo(() => {
    const sphereGeo = new THREE.SphereGeometry(1, 64, 64);
    
    // Create custom shader material for beach ball pattern
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        tAxis: { value: new THREE.Vector3(
          Math.sin(momentTensor.tAxis.azimuth * Math.PI / 180) * Math.cos(momentTensor.tAxis.plunge * Math.PI / 180),
          Math.sin(momentTensor.tAxis.plunge * Math.PI / 180),
          Math.cos(momentTensor.tAxis.azimuth * Math.PI / 180) * Math.cos(momentTensor.tAxis.plunge * Math.PI / 180)
        )},
        pAxis: { value: new THREE.Vector3(
          Math.sin(momentTensor.pAxis.azimuth * Math.PI / 180) * Math.cos(momentTensor.pAxis.plunge * Math.PI / 180),
          Math.sin(momentTensor.pAxis.plunge * Math.PI / 180),
          Math.cos(momentTensor.pAxis.azimuth * Math.PI / 180) * Math.cos(momentTensor.pAxis.plunge * Math.PI / 180)
        )},
        strike: { value: momentTensor.nodalPlane1.strike * Math.PI / 180 },
        dip: { value: momentTensor.nodalPlane1.dip * Math.PI / 180 },
      },
      vertexShader: `
        varying vec3 vPosition;
        varying vec3 vNormal;
        
        void main() {
          vPosition = position;
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 tAxis;
        uniform vec3 pAxis;
        uniform float strike;
        uniform float dip;
        
        varying vec3 vPosition;
        varying vec3 vNormal;
        
        void main() {
          vec3 normal = normalize(vNormal);
          
          // Determine quadrant based on T and P axes
          float tDot = dot(normal, normalize(tAxis));
          float pDot = dot(normal, normalize(pAxis));
          
          // Create beach ball pattern
          // Compressional quadrants (white) vs tensional quadrants (colored)
          vec3 compressionalColor = vec3(0.95, 0.95, 0.97);
          vec3 tensionalColor = vec3(0.2, 0.4, 0.8);
          
          // Simple quadrant determination
          float pattern = sign(tDot) * sign(pDot);
          
          vec3 color = mix(tensionalColor, compressionalColor, step(0.0, pattern));
          
          // Add outline for nodal planes
          float outline = smoothstep(0.02, 0.03, abs(tDot)) * smoothstep(0.02, 0.03, abs(pDot));
          color = mix(vec3(0.1), color, outline);
          
          gl_FragColor = vec4(color, 1.0);
        }
      `,
      side: THREE.DoubleSide,
    });

    return { geometry: sphereGeo, material: mat };
  }, [momentTensor]);

  // Gentle rotation animation
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.2;
    }
  });

  return (
    <group position={position}>
      <mesh ref={meshRef} geometry={geometry} material={material} scale={scale}>
        {/* Add wireframe outline for clarity */}
      </mesh>
      
      {/* Outer glow ring */}
      <mesh scale={scale * 1.1}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshBasicMaterial
          color="#4488ff"
          transparent
          opacity={0.1}
          side={THREE.BackSide}
        />
      </mesh>
    </group>
  );
}
