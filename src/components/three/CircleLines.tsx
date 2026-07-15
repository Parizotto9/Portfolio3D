"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";

type Props = {
  radius?: number;
  segments?: number;
  color?: string;
  waveAmplitude?: number;
  waveCount?: number;
  arcFraction?: number;
  arcColor?: string;
  arcRotationSpeed?: number;
  arcCount?: number;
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

function createArcLine(
  arcSegments: number,
  arcFraction: number,
  radius: number,
  waveAmplitude: number,
  waveCount: number,
  arcColor: string,
) {
  const arcPoints = buildCirclePoints(
    0,
    Math.PI * 2 * arcFraction,
    arcSegments,
    radius,
    waveAmplitude,
    waveCount,
  );

  const geometry = new THREE.BufferGeometry().setFromPoints(arcPoints);

  // Per-vertex opacity: 0 at the tail, 1 at the head, so the arc fades in
  // along its own length instead of having one flat opacity.
  const opacities = new Float32Array(arcSegments + 1);
  for (let i = 0; i <= arcSegments; i++) {
    opacities[i] = i / arcSegments;
  }
  geometry.setAttribute("opacity", new THREE.BufferAttribute(opacities, 1));

  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthTest: false,
    uniforms: { color: { value: new THREE.Color(arcColor) } },
    vertexShader: `
      attribute float opacity;
      varying float vOpacity;
      void main() {
        vOpacity = opacity;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 color;
      varying float vOpacity;
      void main() {
        gl_FragColor = vec4(color, vOpacity);
      }
    `,
  });

  const line = new THREE.Line(geometry, material);
  line.renderOrder = 1;
  return line;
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
  arcCount = 3,
}: Props) {
  const arcLineRefs = useRef<(THREE.Line | null)[]>([]);
  // One speed per ring (shared by every arc on it) and a random base angle so
  // different CircleLines instances don't move in lockstep with each other.
  const speedFactorRef = useRef(0.6 + Math.random() * 0.4);
  const arcStatesRef = useRef(
    (() => {
      const baseTheta = Math.random() * Math.PI * 2;
      // Evenly spaced around the ring, same speed, so they stay equally spaced forever.
      return Array.from({ length: arcCount }, (_, i) => ({
        theta: baseTheta + (i * Math.PI * 2) / arcCount,
      }));
    })(),
  );

  const mainLine = useMemo(() => {
    const mainPoints = buildCirclePoints(
      0,
      Math.PI * 2,
      segments,
      radius,
      waveAmplitude,
      waveCount,
    );
    const line = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(mainPoints),
      new THREE.LineBasicMaterial({
        color,
        transparent: true,
        opacity: 0.1,
        linewidth: 4,
      }),
    );
    line.renderOrder = 0;
    return line;
  }, [radius, segments, color, waveAmplitude, waveCount]);

  const arcSegments = useMemo(
    () => Math.max(1, Math.round(segments * arcFraction)),
    [segments, arcFraction],
  );

  const arcLines = useMemo(
    () =>
      Array.from({ length: arcCount }, () =>
        createArcLine(
          arcSegments,
          arcFraction,
          radius,
          waveAmplitude,
          waveCount,
          arcColor,
        ),
      ),
    [
      arcCount,
      arcSegments,
      arcFraction,
      radius,
      waveAmplitude,
      waveCount,
      arcColor,
    ],
  );

  useFrame((_, delta) => {
    const arcThetaSpan = Math.PI * 2 * arcFraction;
    const thetaStep = arcRotationSpeed * speedFactorRef.current * delta;

    arcLines.forEach((_arcLine, i) => {
      const line = arcLineRefs.current[i];
      const state = arcStatesRef.current[i];
      if (!line || !state) return;

      state.theta += thetaStep;

      // Slide the arc along the main line's exact path (like a snake), instead
      // of rigidly rotating its own baked-in shape.
      const points = buildCirclePoints(
        state.theta,
        state.theta + arcThetaSpan,
        arcSegments,
        radius,
        waveAmplitude,
        waveCount,
      );
      line.geometry.setFromPoints(points);
    });
  });

  return (
    <group>
      <primitive object={mainLine} />
      {arcLines.map((arcLine, i) => (
        <primitive
          key={i}
          object={arcLine}
          ref={(el: THREE.Line | null) => {
            arcLineRefs.current[i] = el;
          }}
        />
      ))}
    </group>
  );
}
