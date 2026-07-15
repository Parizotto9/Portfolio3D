"use client";

import { useRef, forwardRef, useMemo, useState, useEffect } from "react";
import * as THREE from "three";
import { useFrame, extend, type ThreeElement } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";

type Props = {
  count?: number;
  // radius?: number;
  // spread?: number;
  // speed?: number;
};

export interface TimelineInterface {
  test: () => void;
}

const Timeline = forwardRef<TimelineInterface, Props>(function Timeline(
  { count = 5000 },
  ref,
) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [progress, setProgress] = useState(0);
  // const animationDuration = 5;
  //  primeiro topico
  // const [size, setSize] = useState<[number, number, number]>([1, 1, 0.2]);
  // const [radius, setRadius] = useState(0.1);
  const [boxProgress, setBoxProgress] = useState(0);
  // const targetSize = [10, 10, 2];
  // const targetRadius = 1;
  // const animationDuration = 3;

  const fullCurve = useMemo(() => {
    const points = [];
    points.push([0, 65, 0]);
    points.push([0, 15, 0]);
    points.push([0, 5, 0]);
    // points.push([0, 5, 0]);
    for (let i = 0; i <= Math.PI / 2; i += 0.02) {
      points.push([-5 * Math.cos(i) + 5, -5 * Math.sin(i) + 5, 0]);
    }
    // points.push([10, 0, 0]);
    for (let i = Math.PI; i <= (3 * Math.PI) / 2; i += 0.02) {
      points.push([-5 * Math.sin(i) + 60, -5 * Math.cos(i) - 5, 0]);
    }
    points.push([65, -15, 0]);
    points.push([65, -65, 0]);
    for (let i = 0; i <= Math.PI / 2; i += 0.02) {
      points.push([65, -5 * Math.sin(i) - 70, 5 - 5 * Math.cos(i)]);
    }
    points.push([65, -75, 45]);
    for (let i = Math.PI; i <= (3 * Math.PI) / 2; i += 0.02) {
      points.push([65, -5 * Math.cos(i) - 80, 45 - 5 * Math.sin(i)]);
    }
    // points.push([65, -80, 50]);
    // points.push([65, -100, 50]);
    points.push([65, -120, 50]);

    for (let i = Math.PI; i <= (3 * Math.PI) / 2; i += 0.02) {
      points.push([-5 * Math.cos(i) + 60, 5 * Math.sin(i) - 120, 50]);
    }
    points.push([0, -120, 50]);

    return new THREE.CatmullRomCurve3(
      points.map((p) => new THREE.Vector3(...p)),
    );
  }, []);

  // const tubeGeometry = new THREE.TubeGeometry(
  //   curve,
  //   32,
  //   0.2,
  //   8,
  //   false
  // )
  // Anima o progresso de 0 a 1
  useFrame((state, delta) => {
    // if (animationProgress.current < 1) {
    //   animationProgress.current = Math.min(
    //     animationProgress.current + delta / animationDuration,
    //     1
    //   );

    //   const newSize = size.map(
    //     (s, i) => s + (targetSize[i] - s) * (delta / animationDuration)
    //   );
    //   setSize(newSize as [number, number, number]);

    //   setRadius(radius + (targetRadius - radius) * (delta / animationDuration));
    // }
    setBoxProgress((prev) => Math.min(prev + delta / 10, 1)); // Duration here

    setProgress((prev) => Math.min(prev + delta / 3, 2));
  });

  let currentSize, currentRadius;
  const tubularSegments = 400;
  const radialSegments = 8;

  if (boxProgress < 0.33) {
    // Estágio 1: cresce para um cubo (0 a 0.33)
    const t = boxProgress / 0.33; // normaliza para 0-1
    const eased = 1 - Math.pow(1 - t, 3);

    currentSize = [
      THREE.MathUtils.lerp(1, 8, eased),
      THREE.MathUtils.lerp(1, 8, eased),
      THREE.MathUtils.lerp(0.2, 8, eased),
    ];
    currentRadius = THREE.MathUtils.lerp(0.1, 0.5, eased);
  } else if (boxProgress < 0.66) {
    // Estágio 2: vira uma bola (0.33 a 0.66)
    const t = (boxProgress - 0.33) / 0.33;
    const eased = 1 - Math.pow(1 - t, 3);

    currentSize = [8, 8, 8]; // mantém tamanho
    currentRadius = THREE.MathUtils.lerp(0.5, 4, eased); // radius aumenta muito
  } else {
    // Estágio 3: vai para forma final (0.66 a 1)
    const t = (boxProgress - 0.66) / 0.34;
    const eased = 1 - Math.pow(1 - t, 3);

    currentSize = [
      THREE.MathUtils.lerp(8, 10, eased),
      THREE.MathUtils.lerp(8, 10, eased),
      THREE.MathUtils.lerp(8, 2, eased),
    ];
    currentRadius = THREE.MathUtils.lerp(4, 1, eased);
  }

  useEffect(() => {
    if (meshRef.current && meshRef.current.geometry) {
      const geometry = meshRef.current.geometry;

      // Calcula com precisão decimal
      const segmentsToShow = tubularSegments * progress;

      const indicesPerSegment = radialSegments * 6;
      const indexCount = Math.floor(segmentsToShow * indicesPerSegment);

      geometry.setDrawRange(0, indexCount);
    }
  }, [progress, tubularSegments, radialSegments]);

  return (
    <mesh onPointerOver={console.log} ref={meshRef}>
      <tubeGeometry args={[fullCurve, 120, 1, 8, false]} />
      {/* <RoundedBox
        args={currentSize}
        radius={currentRadius}
        rotation={[0, 0, Math.PI / 4]}
        steps={1}
        smoothness={4}
        bevelSegments={4}
        creaseAngle={0.4}
        onClick={() => setBoxProgress(0)}
      >
        <meshPhongMaterial
          color="#008b8b"
          emissive="#004444" // Emit light from material
          emissiveIntensity={0.1}
        />
      </RoundedBox> */}
      <meshStandardMaterial
        color="#008b8b"
        metalness={0.1}
        roughness={0.6}
        // wireframe
        emissive="#004444" // Emit light from material
        emissiveIntensity={0.1}
        opacity={0}
        // transparent
        // opacity={0.9}
      />
    </mesh>
  );
});

export default Timeline;
