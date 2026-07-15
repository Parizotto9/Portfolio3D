// import Image from "next/image";
"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import ParticlesCircle, { ParticlesInterface } from "./ParticlesCircle";
// import Timeline, { TimelineInterface } from "./Timeline";
import CircleLines from "./CircleLines";
import { useRef } from "react";
import type * as THREE from "three";

// Minimal sanity test: plain JSX mesh + useFrame, no manual THREE objects.
function SpinningBox() {
  const meshRef = useRef<THREE.Mesh>(null);
  useFrame((_, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.z += delta;
    }
  });
  return (
    <mesh ref={meshRef} position={[0, 0, 0]}>
      <boxGeometry args={[2, 2, 2]} />
      <meshBasicMaterial color="lime" />
    </mesh>
  );
}

export default function Scene() {
  const childRef = useRef<ParticlesInterface>(null);
  // const childTimeRef = useRef<TimelineInterface>(null);

  const test = () => {
    childRef.current?.test();
  };

  return (
    <>
      <button
        className="bg-amber-600 p-4 text-amber-50 cursor-pointer"
        onClick={() => test()}
      >
        Test
      </button>
      <Canvas
        camera={{ position: [0, 0, 30], fov: 50 }}
        style={{ width: "100%", height: "100vh" }}
        frameloop="always"
      >
        {/* Light */}
        <ambientLight intensity={0.7} />
        <directionalLight position={[5, 5, 5]} intensity={1} />

        {/* Objects */}
        {/* <mesh>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="royalblue" />
        </mesh> */}
        {/* <ParticlesCircle ref={childRef} /> */}
        {/* <Timeline ref={childTimeRef} /> */}
        {Array.from({ length: 15 }).map((_, i) => (
          <CircleLines key={i} radius={5 + i * 0.5} arcColor="red" />
        ))}
        {/* <SpinningBox /> */}
        {/* Camera Controls */}
        <OrbitControls />
      </Canvas>
    </>
  );
}
