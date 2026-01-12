/* eslint-disable @typescript-eslint/no-explicit-any */
import { useGLTF, Instances, Instance } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { useEffect, useLayoutEffect, useMemo } from "react";
import Item from "./Item";

function Wave() {
  const { nodes, materials }: any = useGLTF("/Clip.glb");
  const wave = useRef({ time: 0 });
  const group = useRef<any>(null);
  const material = useRef<THREE.MeshStandardMaterial | any>(
    nodes.Circle.material
  );
  const newMaterial = useRef<THREE.MeshStandardMaterial>(
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      metalness: 0.3, // menos metálico
      roughness: 0.7, // mais rugoso = mais difuso
      color: "#00ffff",
      // emissive: "#ffff00", // brilho próprio
      // emissiveIntensity: 0,
    })
  );

  //COLOR CHANGE
  const baseColor = new THREE.Color("#ffffff");

  const temp = new THREE.Object3D();

  const ROWS = 15;
  const COLS = 75;
  const SPACING_X = 0.65;
  const SPACING_Z = 1.6;

  const SPEED = 0.6; // velocidade da onda
  const SPATIAL_FREQ = 0.35; // espaçamento entre ondas
  const AMPLITUDE = 0.7; // altura

  const ROTATION_STRENGTH = 0.6;

  useFrame(() => {
    const time = wave.current.time;

    let i = 0;

    // ponto de origem da onda (ex: centro do grid)
    const originX = (COLS * SPACING_X) / 2;
    const originZ = (ROWS * SPACING_Z) / 2;

    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        // posição base
        const x1 = col * SPACING_X;
        const z1 = row * SPACING_Z;

        // distância até a origem
        const dx = x1 - originX;
        const dz = z1 - originZ;
        const dist = Math.sqrt(dx * dx + dz * dz);

        // Rotation
        const phase1 = dist * SPATIAL_FREQ - time * SPEED;
        const y1 = Math.sin(phase1) * AMPLITUDE;

        const slope1 = Math.cos(phase1) * ROTATION_STRENGTH;

        const nx = dx / dist || 0;
        const nz = dz / dist || 0;

        temp.rotation.set(
          -nz * slope1, // inclinação em X
          0,
          nx * slope1 // inclinação em Z
        );
        //

        temp.position.set(x1, y1, z1);
        temp.updateMatrix();
        group.current.setMatrixAt(i++, temp.matrix);

        // segunda instância (offset)
        const x2 = x1 + SPACING_X / 2;
        const z2 = z1 + SPACING_Z / 2;

        const dx2 = x2 - originX;
        const dz2 = z2 - originZ;
        const dist2 = Math.sqrt(dx2 * dx2 + dz2 * dz2);

        // Rotation
        const phase2 = dist2 * SPATIAL_FREQ - time * SPEED;
        const y2 = Math.sin(phase2) * AMPLITUDE;

        const slope2 = Math.cos(phase2) * ROTATION_STRENGTH;

        const nx2 = dx2 / dist2 || 0;
        const nz2 = dz2 / dist2 || 0;

        temp.rotation.set(-nz2 * slope2, 0, nx2 * slope2);
        //

        temp.position.set(x2, y2, z2);
        temp.updateMatrix();
        group.current.setMatrixAt(i++, temp.matrix);
      }
    }

    group.current.instanceMatrix.needsUpdate = true;

    // console.log("group:", group);
  });

  useEffect(() => {
    gsap.to(wave.current, {
      time: "+=20",
      duration: 10,
      ease: "none",
      repeat: -1,
    });
  }, []);

  //COLOR CHANGE

  useEffect(() => {
    if (!group.current) return;

    for (let i = 0; i < ROWS * COLS * 2; i++) {
      group.current.setColorAt(i, baseColor);
    }

    group.current.instanceColor.needsUpdate = true;
  }, []);

  return (
    <Instances
      ref={group}
      geometry={nodes.Circle.geometry}
      // material={newMaterial.current}
      limit={ROWS * COLS * 2}
    >
      <meshStandardMaterial />
      {Array.from({ length: ROWS * COLS * 2 }).map((_, i) => (
        // <Instance key={i} />
        <Item key={i} index={i} groupRef={group} />
      ))}
    </Instances>
  );
}
useGLTF.preload("/Clip.glb");

export default Wave;
