"use client";

import {
  useMemo,
  useRef,
  forwardRef,
  useImperativeHandle,
  useState,
} from "react";
import { Points, PointMaterial } from "@react-three/drei";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";

type Props = {
  count?: number;
  radius?: number;
  spread?: number;
  speed?: number;
};

export interface ParticlesInterface {
  test: () => void;
}

const ParticlesCircle = forwardRef<ParticlesInterface, Props>(
  function ParticlesCircle(
    { count = 5000, spread = 10, radius = 2, speed = 0.2 },
    ref
  ) {
    const group = useRef<THREE.Group>(null);
    const pointsRef = useRef<THREE.Points>(null);
    const [isSpread, setIsSpread] = useState(false);
    const currentSpeed = isSpread ? speed : speed * 0.5;

    // Generate uniform dots positions
    const positionUniform = useMemo(() => {
      const arr = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const theta = 2 * Math.PI * Math.random(); // value between 0 and 2 PI
        const z = 2 * Math.random() - 1; // Longitude
        const rxy = Math.sqrt(1 - z * z); // circle radius in corresponding latitude
        const x = rxy * Math.cos(theta); // x coordinate in circle border
        const y = rxy * Math.sin(theta); // y coordinate in circle border
        arr[i * 3 + 0] = x * radius; // x at scale
        arr[i * 3 + 1] = y * radius; // y at scale
        arr[i * 3 + 2] = z * radius; // z at scale
      }
      return arr;
    }, [count, radius]);

    // Generate random dot positions one time
    const positionsSpread = useMemo(() => {
      const arr = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        arr[i * 3 + 0] = (Math.random() - 0.5) * spread; // x
        arr[i * 3 + 1] = (Math.random() - 0.5) * spread; // y
        arr[i * 3 + 2] = (Math.random() - 0.5) * spread; // z
      }
      return arr;
    }, [count, spread]);

    //used Position (it change)
    const positions = useMemo(
      () => new Float32Array(positionUniform),
      [positionUniform]
    );

    const startRef = useRef<Float32Array | null>(null); //
    const targetRef = useRef<Float32Array | null>(null);
    const t0Ref = useRef(0);
    const durRef = useRef(1000);

    //internal function to animate sphere
    const morphTo = (target: Float32Array, ms = 1000) => {
      startRef.current = new Float32Array(positions);
      targetRef.current = target;
      t0Ref.current = performance.now();
      durRef.current = ms;
    };
    // const toggle = () => {
    //     setIsSpread((s) => {
    //         morphTo(s ? positionsSpread: positionUniform, 1000);
    //         return !s;
    //     })
    // }
    const ease = (t: number) => {
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    };

    useFrame((_, dt) => {
      if (group.current) group.current.rotation.y += currentSpeed * dt;

      if (!startRef.current || !targetRef.current) return;

      const t = Math.min(
        1,
        (performance.now() - t0Ref.current) / durRef.current
      );
      const k = ease(t);

      for (let i = 0; i < positions.length; i++) {
        positions[i] =
          startRef.current[i] +
          (targetRef.current[i] - startRef.current[i]) * k;
      }

      //Tell drei/three that positions changed
      const geom = pointsRef.current?.geometry as
        | THREE.BufferGeometry
        | undefined;
      const attr = geom?.getAttribute("position") as
        | THREE.BufferAttribute
        | undefined;
      if (attr) attr.needsUpdate = true;

      //   attrRef.current.needsUpdate = true;
      //   if (t >= 1) {
      //     startRef.current = null;
      //     targetRef.current = null;
      //   }

      //   if (!group.current) return;
      //   group.current.rotation.y += speed * dt; // rotate in Y axle
      //group.current.rotation.x += 0.05 * dt
    });

    useImperativeHandle(ref, () => ({
      test() {
        setIsSpread((s) => {
          morphTo(s ? positionsSpread : positionUniform, 3000);
          return !s;
        });
      },
    }));

    return (
      <group ref={group}>
        {/* Put HTML inside canvas */}
        {/* <Html position={[0, 0, 0]} transform={false} occlude={false}>
        <button
          onClick={toggle}
          style={{ padding: "6px 10px", borderRadius: 8, border: "1px solid #ccc", background: "#fff" }}
        >
          {isSphere ? "Ir p/ Spread" : "Ir p/ Sphere"}
        </button>
      </Html> */}

        {/* <Points>
          <bufferGeometry>
            <bufferAttribute
              ref={attrRef}
              attach="attributes-position"
              args={[positions, 3]}
              array={positions}
              itemSize={3}
              count={positions.length / 3}
            />
          </bufferGeometry>
          <PointMaterial
            size={0.2}
            sizeAttenuation
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </Points> */}

        <Points ref={pointsRef} positions={positions} frustumCulled>
          <PointMaterial
            size={0.02}
            sizeAttenuation
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </Points>
      </group>
    );
  }
);

export default ParticlesCircle;
