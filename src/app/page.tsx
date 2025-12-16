"use client";

import dynamic from "next/dynamic";

const Scene = dynamic(() => import("@/components/three/Scene"), {
  ssr: false,
});

export default function Home() {
  return (
    <div className="font-sans  items-center justify-items-center   border border-amber-400">
      <main style={{ height: "100vh", width: "100%" }}>
        <Scene />
      </main>
    </div>
  );
}
