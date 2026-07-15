"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import type { Line2 } from "three-stdlib";

type Props = {
  radius?: number;
  segments?: number;
  color?: string;
  waveAmplitude?: number;
  waveCount?: number;
  arcFraction?: number;
  arcColor?: string;
  arcRotationSpeed?: number;
  lineWidth?: number;
};

function buildCirclePoints(
  thetaStart: number,
  thetaEnd: number,
  segments: number,
  radius: number,
  waveAmplitude: number,
  waveCount: number,
) {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= segments; i++) {
    const theta = thetaStart + (thetaEnd - thetaStart) * (i / segments);
    // Circle lying on the plane perpendicular to the Z axis (X/Y plane),
    // with a wave ripple applied to the Y coordinate
    const wave = waveAmplitude * Math.sin(waveCount * theta);
    pts.push(
      new THREE.Vector3(
        radius * Math.cos(theta),
        radius * Math.sin(theta),
        wave,
      ),
    );
  }
  return pts;
}

export default function CircleLines({
  radius = 5,
  segments = 120,
  color = "#00ffff",
  waveAmplitude = 0.4,
  waveCount = 6,
  arcFraction = 0.1,
  arcColor = "#ffd700",
  arcRotationSpeed = 0.5,
  lineWidth = 0.25,
}: Props) {
  const arcLineRef = useRef<Line2>(null);
  // Random starting angle and speed offset so multiple rings don't move in lockstep.
  const thetaRef = useRef(Math.random() * Math.PI * 2);
  const speedFactorRef = useRef(0.7 + Math.random() * 0.6);

  const mainPoints = useMemo(
    () =>
      buildCirclePoints(
        0,
        Math.PI * 2,
        segments,
        radius,
        waveAmplitude,
        waveCount,
      ),
    [radius, segments, waveAmplitude, waveCount],
  );

  const arcSegments = useMemo(
    () => Math.max(1, Math.round(segments * arcFraction)),
    [segments, arcFraction],
  );

  const arcPoints = useMemo(
    () =>
      buildCirclePoints(
        0,
        Math.PI * 2 * arcFraction,
        arcSegments,
        radius,
        waveAmplitude,
        waveCount,
      ),
    [radius, arcSegments, arcFraction, waveAmplitude, waveCount],
  );

  // Per-vertex color: alpha 0 at the tail, 1 at the head, so the arc fades in
  // along its own length instead of having one flat opacity. vertexColors
  // forces the material's base color to white, so the RGB channels carry
  // arcColor directly.
  const arcVertexColors = useMemo<[number, number, number, number][]>(() => {
    const c = new THREE.Color(arcColor);
    return Array.from({ length: arcSegments + 1 }, (_, i) => [
      c.r,
      c.g,
      c.b,
      i / arcSegments,
    ]);
  }, [arcColor, arcSegments]);

  useFrame((_, delta) => {
    if (!arcLineRef.current) return;

    thetaRef.current += arcRotationSpeed * speedFactorRef.current * delta;
    const arcThetaSpan = Math.PI * 2 * arcFraction;

    // Slide the arc along the main line's exact path (like a snake), instead
    // of rigidly rotating its own baked-in shape.
    const points = buildCirclePoints(
      thetaRef.current,
      thetaRef.current + arcThetaSpan,
      arcSegments,
      radius,
      waveAmplitude,
      waveCount,
    );
    const flat = points.flatMap((p) => [p.x, p.y, p.z]);
    arcLineRef.current.geometry.setPositions(flat);
  });

  return (
    <group>
      <Line
        points={mainPoints}
        color={color}
        lineWidth={lineWidth}
        worldUnits
        transparent
        opacity={0.2}
        depthTest={false}
        renderOrder={0}
      />
      <Line
        ref={arcLineRef}
        points={arcPoints}
        vertexColors={arcVertexColors}
        lineWidth={lineWidth}
        worldUnits
        depthTest={false}
        renderOrder={1}
      />
    </group>
  );
}
