/* eslint-disable @typescript-eslint/no-explicit-any */
import { useFrame } from "@react-three/fiber";
import { useGLTF, Instances, Instance } from "@react-three/drei";
import { useState, useRef, useEffect } from "react";
import * as THREE from "three";

function Item({ index, groupRef, ...props }: any) {
  const ref = useRef<any>(null);
  const [color, setColor] = useState(() => new THREE.Color("#00ffff"));
  const baseColor = new THREE.Color("#00ffff");
  const hoverColor = new THREE.Color("#ff0000");
  const [hovered, setHover] = useState(false);

  const onHover = (e: any) => {
    e.stopPropagation();
    setColor(new THREE.Color("#ff0000"));
  };

  const onOut = () => {
    setColor(new THREE.Color("#00ffff"));
  };

  return (
    <Instance
      ref={ref}
      //   {...props}
      onPointerOver={onHover}
      onPointerOut={onOut}
      color={color}
    />
  );
}

export default Item;
