"use client"

import React, { useRef, useMemo } from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import { OrbitControls, PerspectiveCamera, Stars, Float, ContactShadows, Environment } from "@react-three/drei"
import * as THREE from "three"

// Atom types and colors/radii
const ATOM_STYLES: Record<string, { color: string; radius: number }> = {
  C: { color: "#333333", radius: 0.4 }, // Carbon - Dark Gray
  O: { color: "#ff4d4d", radius: 0.35 }, // Oxygen - Red
  H: { color: "#ffffff", radius: 0.2 }, // Hydrogen - White
  N: { color: "#4d4dff", radius: 0.35 }, // Nitrogen - Blue
  F: { color: "#4dff4d", radius: 0.35 }, // Fluorine - Light Green
  CL: { color: "#1aae1a", radius: 0.45 }, // Chlorine - Green
}

interface Atom {
  element: string
  position: [number, number, number]
}

interface Bond {
  start: number
  end: number
}

interface MoleculeData {
  atoms: Atom[]
  bonds: Bond[]
}

// Simple layout for Aspirin (C9H8O4)
const ASPIRIN: MoleculeData = {
  atoms: [
    { element: "C", position: [0, 0, 0] },
    { element: "C", position: [1.2, 0, 0] },
    { element: "C", position: [1.8, 1.2, 0] },
    { element: "C", position: [1.2, 2.4, 0] },
    { element: "C", position: [0, 2.4, 0] },
    { element: "C", position: [-0.6, 1.2, 0] },
    { element: "O", position: [-1.8, 1.2, 0.5] },
    { element: "O", position: [2.4, 2.4, 0.5] },
    { element: "C", position: [2.8, 3.6, 0] },
    { element: "O", position: [3.8, 3.6, 0.5] },
    { element: "O", position: [2.2, 4.8, -0.5] },
    { element: "H", position: [-0.4, -0.8, 0.5] },
    { element: "H", position: [1.8, -0.8, -0.5] },
  ],
  bonds: [
    { start: 0, end: 1 }, { start: 1, end: 2 }, { start: 2, end: 3 },
    { start: 3, end: 4 }, { start: 4, end: 5 }, { start: 5, end: 0 },
    { start: 5, end: 6 }, { start: 3, end: 7 }, { start: 8, end: 9 },
    { start: 8, end: 10 }, { start: 0, end: 11 }, { start: 1, end: 12 }
  ]
}

// Simple layout for Ibuprofen
const IBUPROFEN: MoleculeData = {
  atoms: [
    { element: "C", position: [0, 0, 0] },
    { element: "C", position: [1.4, 0.2, 0] },
    { element: "C", position: [2.0, 1.4, 0] },
    { element: "C", position: [1.2, 2.4, 0] },
    { element: "C", position: [-0.2, 2.2, 0] },
    { element: "C", position: [-0.8, 1.0, 0] },
    { element: "C", position: [-2.2, 0.8, 0] },
    { element: "C", position: [-3.0, 2.0, 0.5] },
    { element: "C", position: [-3.0, -0.4, -0.5] },
    { element: "O", position: [2.2, 3.4, 0.5] },
    { element: "O", position: [3.4, 1.4, 0.5] },
  ],
  bonds: [
    { start: 0, end: 1 }, { start: 1, end: 2 }, { start: 2, end: 3 },
    { start: 3, end: 4 }, { start: 4, end: 5 }, { start: 5, end: 0 },
    { start: 5, end: 6 }, { start: 6, end: 7 }, { start: 6, end: 8 },
    { start: 3, end: 9 }, { start: 2, end: 10 }
  ]
}

function BondMesh({ start, end }: { start: [number, number, number]; end: [number, number, number] }) {
  const p1 = new THREE.Vector3(...start)
  const p2 = new THREE.Vector3(...end)
  const distance = p1.distanceTo(p2)
  const midpoint = p1.clone().add(p2).multiplyScalar(0.5)

  const direction = p2.clone().sub(p1).normalize()
  const quaternion = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction)

  return (
    <mesh position={midpoint} quaternion={quaternion}>
      <cylinderGeometry args={[0.08, 0.08, distance, 8]} />
      <meshStandardMaterial color="#666666" metalness={0.8} roughness={0.2} />
    </mesh>
  )
}

function Molecule({ data }: { data: MoleculeData }) {
  const group = useRef<THREE.Group>(null)

  useFrame((state) => {
    if (group.current) {
      group.current.rotation.y += 0.005
      group.current.rotation.z += 0.002
    }
  })

  return (
    <group ref={group}>
      {/* Atoms */}
      {data.atoms.map((atom, i) => (
        <mesh key={`atom-${i}`} position={atom.position}>
          <sphereGeometry args={[ATOM_STYLES[atom.element]?.radius || 0.3, 32, 32]} />
          <meshStandardMaterial 
            color={ATOM_STYLES[atom.element]?.color || "#cccccc"} 
            emissive={ATOM_STYLES[atom.element]?.color || "#cccccc"}
            emissiveIntensity={0.2}
            metalness={0.5} 
            roughness={0.1} 
          />
        </mesh>
      ))}

      {/* Bonds */}
      {data.bonds.map((bond, i) => (
        <BondMesh 
          key={`bond-${i}`} 
          start={data.atoms[bond.start].position} 
          end={data.atoms[bond.end].position} 
        />
      ))}
    </group>
  )
}

export function MoleculeViewer3D({ moleculeName }: { moleculeName: string }) {
  const data = useMemo(() => {
    if (moleculeName.includes("Ibuprofen")) return IBUPROFEN;
    return ASPIRIN;
  }, [moleculeName]);

  return (
    <div className="w-full h-full min-h-[400px]">
      <Canvas shadows>
        <PerspectiveCamera makeDefault position={[0, 2, 10]} fov={40} />
        <OrbitControls enableZoom={true} enablePan={true} autoRotate={false} />
        
        <ambientLight intensity={0.5} />
        <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1} castShadow />
        <pointLight position={[-10, -10, -10]} intensity={0.5} />
        <Environment preset="city" />

        <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
          <Molecule data={data} />
        </Float>

        <ContactShadows 
          position={[0, -4, 0]} 
          opacity={0.4} 
          scale={20} 
          blur={2.4} 
          far={4.5} 
        />
        
        <Stars radius={100} depth={50} count={2000} factor={4} saturation={0} fade speed={1} />
      </Canvas>
    </div>
  )
}
