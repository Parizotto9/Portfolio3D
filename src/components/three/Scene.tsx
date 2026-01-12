// "use client";

import { useGLTF, useAnimations, OrbitControls } from "@react-three/drei";
import { Canvas, useThree, useFrame } from "@react-three/fiber";
import { forwardRef, useEffect, Suspense } from "react";
import Wave from "./Wave/Wave";

// function RotatingModel({ position }: { position: [number, number, number] }) {
//   const { scene } = useGLTF("/Clip.glb");
//   const ref = useRef<any>(null);

//   useFrame((_, delta) => {
//     if (!ref.current) return;
//     ref.current.rotation.y += delta; // rotação contínua
//   });

//   return <primitive ref={ref} object={scene.clone()} position={position} />;
// }

function CameraController() {
  const { camera } = useThree();

  useEffect(() => {
    camera.position.set(0, 50, 0); // acima
    camera.lookAt(4, 100, 0); // olhando para o objeto
    camera.updateProjectionMatrix();
  }, [camera]);

  return null;
}

export interface TimelineInterface {
  addTube: () => void;
  clearTubes: () => void;
}

const Timeline = forwardRef<TimelineInterface>((props, ref) => {
  return (
    <>
      <button onClick={() => console.log("oi")}>oi</button>
      <Canvas camera={{ fov: 50 }} style={{ width: "100%", height: "100vh" }}>
        <CameraController />
        <ambientLight intensity={1} />
        <directionalLight position={[5, 5, 5]} intensity={10} />
        <ambientLight intensity={0.5} />
        <Suspense fallback={null}>
          <Wave />
        </Suspense>
        <OrbitControls target={[0, 0, 0]} />
      </Canvas>
    </>
  );
});

Timeline.displayName = "Timeline"; //check what is this

export default Timeline;
