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

  // Convert P and T axes from azimuth/plunge to 3D vectors
  const pAxisVector = useMemo(() => {
    const azRad = (momentTensor.pAxis.azimuth * Math.PI) / 180;
    const plungeRad = (momentTensor.pAxis.plunge * Math.PI) / 180;
    
    return new THREE.Vector3(
      Math.cos(plungeRad) * Math.sin(azRad),
      -Math.sin(plungeRad),
      Math.cos(plungeRad) * Math.cos(azRad)
    );
  }, [momentTensor.pAxis]);

  const tAxisVector = useMemo(() => {
    const azRad = (momentTensor.tAxis.azimuth * Math.PI) / 180;
    const plungeRad = (momentTensor.tAxis.plunge * Math.PI) / 180;
    
    return new THREE.Vector3(
      Math.cos(plungeRad) * Math.sin(azRad),
      -Math.sin(plungeRad),
      Math.cos(plungeRad) * Math.cos(azRad)
    );
  }, [momentTensor.tAxis]);

  // Calculate nodal plane normals from strike and dip
  const { nodalPlane1Normal, nodalPlane2Normal, pQuadrantPattern } = useMemo(() => {
    const { strike, dip } = momentTensor.nodalPlane1;
    const { strike: strike2, dip: dip2 } = momentTensor.nodalPlane2;
    
    const strikeRad = (strike * Math.PI) / 180;
    const dipRad = (dip * Math.PI) / 180;
    const strike2Rad = (strike2 * Math.PI) / 180;
    const dip2Rad = (dip2 * Math.PI) / 180;
    
    // Calculate normal to nodal plane 1
    const n1x = Math.sin(dipRad) * Math.sin(strikeRad);
    const n1y = -Math.cos(dipRad);
    const n1z = -Math.sin(dipRad) * Math.cos(strikeRad);
    const n1 = new THREE.Vector3(n1x, n1y, n1z).normalize();
    
    // Calculate normal to nodal plane 2
    const n2x = Math.sin(dip2Rad) * Math.sin(strike2Rad);
    const n2y = -Math.cos(dip2Rad);
    const n2z = -Math.sin(dip2Rad) * Math.cos(strike2Rad);
    const n2 = new THREE.Vector3(n2x, n2y, n2z).normalize();
    
    // Determine which quadrant contains the P-axis
    const pSide1 = Math.sign(pAxisVector.dot(n1));
    const pSide2 = Math.sign(pAxisVector.dot(n2));
    
    // Create a pattern identifier for the P-axis quadrant
    // This will be used to identify which quadrants are compressional
    const pattern = (pSide1 >= 0 ? 1 : 0) * 2 + (pSide2 >= 0 ? 1 : 0);
    
    return {
      nodalPlane1Normal: n1,
      nodalPlane2Normal: n2,
      pQuadrantPattern: pattern,
    };
  }, [momentTensor, pAxisVector]);

  // Generate beach ball geometry with physically correct quadrant coloring
  const geometry = useMemo(() => {
    const sphereGeo = new THREE.SphereGeometry(1, 128, 128);
    const positions = sphereGeo.attributes.position;
    const colors = new Float32Array(positions.count * 3);
    
    // Compressional quadrants are dark
    const compressionalColor = new THREE.Color(0.12, 0.12, 0.15);
    // Tensional quadrants are light
    const tensionalColor = new THREE.Color(0.95, 0.95, 0.97);
    
    for (let i = 0; i < positions.count; i++) {
      const vertex = new THREE.Vector3(
        positions.getX(i),
        positions.getY(i),
        positions.getZ(i)
      ).normalize();
      
      // Determine which quadrant this vertex is in using nodal plane normals
      const side1 = Math.sign(vertex.dot(nodalPlane1Normal));
      const side2 = Math.sign(vertex.dot(nodalPlane2Normal));
      
      // Create pattern for this vertex's quadrant
      const vertexPattern = (side1 >= 0 ? 1 : 0) * 2 + (side2 >= 0 ? 1 : 0);
      
      // Compressional quadrants: P-axis quadrant and its opposite
      // Tensional quadrants: the other two
      // Opposite quadrants are identified by XOR with 3 (binary 11)
      const oppositePattern = pQuadrantPattern ^ 3;
      
      const isCompressional = (vertexPattern === pQuadrantPattern) || 
                             (vertexPattern === oppositePattern);
      
      const color = isCompressional ? compressionalColor : tensionalColor;
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }
    
    sphereGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return sphereGeo;
  }, [nodalPlane1Normal, nodalPlane2Normal, pQuadrantPattern]);

  // Gentle rotation animation
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.15;
    }
  });

  return (
    <group position={position}>
      <mesh ref={meshRef} geometry={geometry} scale={scale}>
        <meshStandardMaterial
          vertexColors
          roughness={0.4}
          metalness={0.2}
          side={THREE.DoubleSide}
        />
      </mesh>
      
      {/* Add edge lines for nodal planes */}
      <mesh scale={scale * 1.01}>
        <sphereGeometry args={[1, 64, 64]} />
        <meshBasicMaterial
          color="#444444"
          wireframe
          transparent
          opacity={0.2}
        />
      </mesh>
      
      {/* Outer glow */}
      <mesh scale={scale * 1.15}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshBasicMaterial
          color="#4488ff"
          transparent
          opacity={0.08}
          side={THREE.BackSide}
        />
      </mesh>
    </group>
  );
}
