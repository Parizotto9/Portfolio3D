// import Image from "next/image";
"use client";

import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import ParticlesCircle, { ParticlesInterface } from "./ParticlesCircle";
import Timeline, { TimelineInterface } from "./Timeline";
import { useRef } from "react";

export default function Scene() {
  const childRef = useRef<ParticlesInterface>(null);
  const childTimeRef = useRef<TimelineInterface>(null);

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
        <Timeline ref={childTimeRef} />
        {/* Camera Controls */}
        <OrbitControls />
      </Canvas>
    </>
  );
}
