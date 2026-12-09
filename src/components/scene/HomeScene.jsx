"use client";

import React, { createContext, useContext, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { PARTS } from "./data";

// The 3D library is only downloaded in the browser, after the page is showing.
const Scene3D = dynamic(() => import("./Scene3D"), { ssr: false });

const SceneContext = createContext(null);
export const useScene = () => useContext(SceneContext);

/** Shares the hero's controls with the 3D scene behind the page. */
export function HomeScene({ children }) {
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true); // stops for good once the visitor takes over
  const [explode, setExplode] = useState(0); // starts with the bonnet shut;

  const controls = useMemo(
    () => ({
      active,
      auto,
      explode,
      advance: () => setActive((i) => (i + 1) % PARTS.length),
      pick: (index) => { setAuto(false); setActive(index); setExplode((v) => Math.max(v, 0.85)); },
      pull: (value) => { setAuto(false); setExplode(value); },
    }),
    [active, auto, explode]
  );

  return (
    <SceneContext.Provider value={controls}>
      <div className="home">
        <Scene3D
          selected={PARTS[active].key}
          explode={explode}
          onPick={(key) => controls.pick(PARTS.findIndex((p) => p.key === key))}
          onTouched={() => setAuto(false)}
        />
        {children}
      </div>
    </SceneContext.Provider>
  );
}
