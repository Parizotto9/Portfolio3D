// "use client";

import { useGLTF, useAnimations, OrbitControls } from "@react-three/drei";
import { Instances, Instance } from "@react-three/drei";
import { Canvas, useThree, useFrame } from "@react-three/fiber";
import {
  forwardRef,
  useImperativeHandle,
  useState,
  useRef,
  useEffect,
  Suspense,
} from "react";
import * as THREE from "three";
import { CatmullRomCurve3, Vector3 } from "three";
import gsap from "gsap";

function InstancedModels() {
  const { nodes, materials }: any = useGLTF("/Clip.glb");
  console.log(nodes, "oioioioioioioi");

  const geometry = nodes.Circle.geometry;
  const material = nodes.Circle.material;

  const group = useRef<any>(null);

  const temp = new THREE.Object3D();

  useFrame(({ clock }) => {
    const time = clock.elapsedTime;

    let i = 0;

    for (let row = 0; row < 15; row++) {
      for (let col = 0; col < 75; col++) {
        // primeira instância
        const y1 = Math.sin(time * 2 + col * 0.4 + row * 0.3) * 0.4;

        temp.position.set(col * 0.65, y1, row * 1.6);
        temp.updateMatrix();
        group.current.setMatrixAt(i++, temp.matrix);

        // segunda instância (offset)
        const y2 = Math.sin(time * 2 + col * 0.4 + row * 0.3 + Math.PI) * 0.4;

        temp.position.set(col * 0.65 + 0.65 / 2, y2, row * 1.6 + 1.6 / 2);
        temp.updateMatrix();
        group.current.setMatrixAt(i++, temp.matrix);
      }
    }

    group.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <Instances
      ref={group}
      geometry={geometry}
      material={material}
      limit={10000}
    >
      {Array.from({ length: 15 }).map((_, index) =>
        Array.from({ length: 75 }).map((_, ind) => (
          <>
            <Instance
              key={`a-${ind * (index + 1)}`}
              position={[ind * 0.65, 0, index * 1.6]}
            />
            <Instance
              key={`b-${ind * (index + 1)}`}
              position={[ind * 0.65 + 0.325, 0, 0.8 + index * 1.6]}
            />
          </>
        ))
      )}
    </Instances>
  );
}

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
        <ambientLight intensity={0.7} />
        <directionalLight position={[5, 5, 5]} intensity={1} />
        <Suspense fallback={null}>
          <InstancedModels />
        </Suspense>
        <OrbitControls target={[0, 0, 0]} />
      </Canvas>
    </>
  );
});

Timeline.displayName = "Timeline";

export default Timeline;
useGLTF.preload("/Clip.glb");
