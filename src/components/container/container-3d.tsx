"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, ContactShadows } from "@react-three/drei";
import * as THREE from "three";
import { RotateCcw, Eye, Box as BoxIcon, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn, formatVolume, formatWeight } from "@/lib/utils";
import type { ContainerFillMetrics } from "@/types";

export interface Container3DParcel {
  id: string;
  reference: string;
  name: string;
  volumeM3: number;
  weightKg: number;
}

const BOX_COLORS = [
  "#0EA5E9",
  "#F97316",
  "#10B981",
  "#6366F1",
  "#0284C7",
  "#F59E0B",
  "#14B8A6",
  "#3B82F6",
];

function AnimatedCargoBox({
  position,
  size,
  color,
  delay,
}: {
  position: [number, number, number];
  size: [number, number, number];
  color: string;
  delay: number;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const startTime = useRef<number | null>(null);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    if (startTime.current === null) startTime.current = clock.getElapsedTime();
    const elapsed = Math.max(0, clock.getElapsedTime() - startTime.current - delay);
    const t = Math.min(1, elapsed / 0.55);
    // Ease out cubic
    const ease = 1 - Math.pow(1 - t, 3);
    meshRef.current.scale.set(ease, ease, ease);
    meshRef.current.position.y = position[1] + (1 - ease) * 0.8;
  });

  return (
    <mesh ref={meshRef} position={position} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={0.42} metalness={0.08} />
    </mesh>
  );
}

function ShippingContainerScene({
  volumeFillPercent,
  parcels,
  containerLengthUnits,
  cameraPreset,
}: {
  volumeFillPercent: number;
  parcels: Container3DParcel[];
  containerLengthUnits: number;
  cameraPreset: "iso" | "side" | "top";
}) {
  const controlsRef = useRef<React.ComponentRef<typeof OrbitControls>>(null);
  const L = containerLengthUnits; // ~6 units for 20ft, ~9.5 for 40ft
  const W = 2.35;
  const H = 2.4;

  // Build stacked cargo boxes inside container proportional to real volumeFillPercent
  const cargoBoxes = useMemo(() => {
    const ratio = Math.min(1, Math.max(0, volumeFillPercent / 100));
    if (ratio <= 0.005) return [];

    const innerL = L - 0.28;
    const innerW = W - 0.24;
    const innerH = H - 0.24;

    const colsX = Math.max(4, Math.round(L * 1.4));
    const colsZ = 3;
    const layersY = 3;
    const totalSlots = colsX * colsZ * layersY;

    const slotL = innerL / colsX;
    const slotW = innerW / colsZ;
    const slotH = innerH / layersY;

    const targetSlots = Math.max(
      parcels.length > 0 ? Math.min(totalSlots, Math.max(1, Math.round(ratio * totalSlots))) : Math.round(ratio * totalSlots),
      ratio > 0 ? 1 : 0
    );

    const boxes: {
      key: string;
      position: [number, number, number];
      size: [number, number, number];
      color: string;
      delay: number;
    }[] = [];

    let count = 0;
    for (let ix = 0; ix < colsX && count < targetSlots; ix++) {
      for (let iy = 0; iy < layersY && count < targetSlots; iy++) {
        for (let iz = 0; iz < colsZ && count < targetSlots; iz++) {
          const x = -innerL / 2 + slotL * (ix + 0.5);
          const y = 0.14 + slotH * (iy + 0.5);
          const z = -innerW / 2 + slotW * (iz + 0.5);

          boxes.push({
            key: `${ix}-${iy}-${iz}`,
            position: [x, y, z],
            size: [slotL * 0.9, slotH * 0.9, slotW * 0.9],
            color: BOX_COLORS[(ix + iy + iz) % BOX_COLORS.length],
            delay: count * 0.035,
          });
          count++;
        }
      }
    }
    return boxes;
  }, [volumeFillPercent, parcels.length, L, W, H]);

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    if (cameraPreset === "iso") {
      controls.object.position.set(L * 0.82, 4.1, 5.2);
    } else if (cameraPreset === "side") {
      controls.object.position.set(0, 1.8, 7.2);
    } else if (cameraPreset === "top") {
      controls.object.position.set(0, 8.2, 0.2);
    }
    controls.target.set(0, H * 0.45, 0);
    controls.update();
  }, [cameraPreset, L, H]);

  const ribCount = Math.floor(L * 3);

  return (
    <>
      <ambientLight intensity={0.75} />
      <directionalLight
        position={[7, 11, 6]}
        intensity={1.35}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight position={[-6, 4, -5]} intensity={0.45} color="#BAE6FD" />

      <group>
        {/* Floor deck (wooden maritime plank look) */}
        <mesh position={[0, 0.06, 0]} receiveShadow>
          <boxGeometry args={[L, 0.12, W]} />
          <meshStandardMaterial color="#8B6A47" roughness={0.85} />
        </mesh>

        {/* Back wall (navy corrugated steel) */}
        <mesh position={[0, H / 2 + 0.06, -W / 2]} castShadow receiveShadow>
          <boxGeometry args={[L, H, 0.08]} />
          <meshStandardMaterial color="#0F2B5B" metalness={0.45} roughness={0.45} />
        </mesh>

        {/* Left closed end wall */}
        <mesh position={[-L / 2, H / 2 + 0.06, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.08, H, W]} />
          <meshStandardMaterial color="#0B2249" metalness={0.45} roughness={0.45} />
        </mesh>

        {/* Corrugated external ribs along back wall */}
        {Array.from({ length: ribCount }).map((_, idx) => {
          const rx = -L / 2 + 0.2 + (idx * (L - 0.4)) / Math.max(1, ribCount - 1);
          return (
            <mesh key={idx} position={[rx, H / 2 + 0.06, -W / 2 - 0.03]}>
              <boxGeometry args={[0.06, H - 0.12, 0.04]} />
              <meshStandardMaterial color="#163E7A" metalness={0.5} roughness={0.4} />
            </mesh>
          );
        })}

        {/* Semi-transparent roof & front cutaway frame */}
        <mesh position={[0, H + 0.08, 0]}>
          <boxGeometry args={[L, 0.06, W]} />
          <meshStandardMaterial
            color="#0EA5E9"
            transparent
            opacity={0.14}
            roughness={0.2}
          />
        </mesh>
        <mesh position={[0, H / 2 + 0.06, W / 2]}>
          <boxGeometry args={[L, H, 0.03]} />
          <meshStandardMaterial
            color="#BAE6FD"
            transparent
            opacity={0.07}
            roughness={0.1}
          />
        </mesh>

        {/* Steel frame corner posts */}
        {[
          [-L / 2, W / 2],
          [L / 2, W / 2],
          [-L / 2, -W / 2],
          [L / 2, -W / 2],
        ].map(([px, pz], idx) => (
          <mesh key={idx} position={[px, H / 2 + 0.06, pz]}>
            <boxGeometry args={[0.1, H + 0.08, 0.1]} />
            <meshStandardMaterial color="#0A1D3D" metalness={0.65} roughness={0.35} />
          </mesh>
        ))}

        {/* Top longitudinal beams */}
        {[W / 2, -W / 2].map((pz, idx) => (
          <mesh key={idx} position={[0, H + 0.08, pz]}>
            <boxGeometry args={[L + 0.08, 0.09, 0.09]} />
            <meshStandardMaterial color="#0A1D3D" metalness={0.65} roughness={0.35} />
          </mesh>
        ))}

        {/* Open cargo doors at right end (+L/2) */}
        <mesh position={[L / 2 + 0.45, H / 2 + 0.06, -W / 2 - 0.04]} rotation={[0, 0.35, 0]}>
          <boxGeometry args={[0.95, H - 0.08, 0.05]} />
          <meshStandardMaterial color="#133670" metalness={0.4} roughness={0.45} />
        </mesh>
        <mesh position={[L / 2 + 0.45, H / 2 + 0.06, W / 2 + 0.04]} rotation={[0, -0.35, 0]}>
          <boxGeometry args={[0.95, H - 0.08, 0.05]} />
          <meshStandardMaterial color="#133670" metalness={0.4} roughness={0.45} />
        </mesh>

        {/* Cargo parcels inside */}
        {cargoBoxes.map((b) => (
          <AnimatedCargoBox
            key={b.key}
            position={b.position}
            size={b.size}
            color={b.color}
            delay={b.delay}
          />
        ))}
      </group>

      <ContactShadows position={[0, -0.01, 0]} opacity={0.35} scale={16} blur={2.2} />
      <gridHelper args={[18, 18, "#CBD5E1", "#E2E8F0"]} position={[0, -0.02, 0]} />

      <OrbitControls
        ref={controlsRef}
        enableDamping
        dampingFactor={0.07}
        minDistance={3.5}
        maxDistance={15}
        maxPolarAngle={Math.PI / 2 - 0.04}
      />
    </>
  );
}

export function ContainerViewer3D({
  containerNumber,
  containerType,
  metrics,
  parcels = [],
}: {
  containerNumber: string;
  containerType: string;
  metrics: ContainerFillMetrics;
  parcels?: Container3DParcel[];
}) {
  const [preset, setPreset] = useState<"iso" | "side" | "top">("iso");
  const isForty = containerType.includes("FORTY");

  return (
    <div className="relative rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-900 via-[#0A1E40] to-[#0F2B5B] overflow-hidden shadow-lg">
      {/* Top HUD */}
      <div className="absolute top-4 left-4 right-4 z-10 flex flex-wrap items-center justify-between gap-3 pointer-events-none">
        <div className="pointer-events-auto rounded-xl bg-slate-950/75 backdrop-blur-md border border-white/15 px-3.5 py-2 text-white">
          <div className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-sky-400 animate-pulse" />
            <span className="text-xs font-bold tracking-wide uppercase">
              Simulation 3D Temps Réel — {containerNumber}
            </span>
          </div>
          <p className="text-[11px] text-slate-300 mt-0.5">
            Faites glisser pour pivoter • Molette pour zoomer
          </p>
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5 rounded-xl bg-slate-950/75 backdrop-blur-md border border-white/15 p-1">
          <Button
            size="xs"
            variant={preset === "iso" ? "default" : "ghost"}
            className={cn(
              "text-xs",
              preset === "iso" ? "bg-sky-500 text-white" : "text-slate-200 hover:bg-white/10"
            )}
            onClick={() => setPreset("iso")}
          >
            <RotateCcw className="size-3 mr-1" /> 3D Iso
          </Button>
          <Button
            size="xs"
            variant={preset === "side" ? "default" : "ghost"}
            className={cn(
              "text-xs",
              preset === "side" ? "bg-sky-500 text-white" : "text-slate-200 hover:bg-white/10"
            )}
            onClick={() => setPreset("side")}
          >
            <Eye className="size-3 mr-1" /> Profil
          </Button>
          <Button
            size="xs"
            variant={preset === "top" ? "default" : "ghost"}
            className={cn(
              "text-xs",
              preset === "top" ? "bg-sky-500 text-white" : "text-slate-200 hover:bg-white/10"
            )}
            onClick={() => setPreset("top")}
          >
            <Layers className="size-3 mr-1" /> Dessus
          </Button>
        </div>
      </div>

      {/* 3D Canvas */}
      <div className="h-[380px] sm:h-[440px] w-full">
        <Canvas
          shadows
          camera={{ position: [isForty ? 7.8 : 5.2, 4.1, 5.2], fov: 42 }}
          dpr={[1, 2]}
        >
          <color attach="background" args={["#0A1935"]} />
          <ShippingContainerScene
            volumeFillPercent={metrics.volumeFillPercent}
            parcels={parcels}
            containerLengthUnits={isForty ? 9.2 : 6.0}
            cameraPreset={preset}
          />
        </Canvas>
      </div>

      {/* Bottom Live Metrics Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 border-t border-white/10 bg-slate-950/80 backdrop-blur-md px-4 py-3 text-white">
        <div>
          <div className="text-[10px] uppercase tracking-wider text-slate-400">Volume utilisé</div>
          <div className="text-sm font-bold text-sky-300">{formatVolume(metrics.usedVolumeM3)}</div>
        </div>
        <div>
          <div className="text-[10px] uppercase tracking-wider text-slate-400">Capacité totale</div>
          <div className="text-sm font-bold">{formatVolume(metrics.capacityM3)}</div>
        </div>
        <div>
          <div className="text-[10px] uppercase tracking-wider text-slate-400">Volume restant</div>
          <div className="text-sm font-bold text-emerald-300">{formatVolume(metrics.remainingVolumeM3)}</div>
        </div>
        <div>
          <div className="text-[10px] uppercase tracking-wider text-slate-400">Remplissage vol.</div>
          <div className="text-sm font-bold text-orange-400">{metrics.volumeFillPercent}%</div>
        </div>
        <div>
          <div className="text-[10px] uppercase tracking-wider text-slate-400">Poids total</div>
          <div className="text-sm font-bold">{formatWeight(metrics.usedWeightKg)}</div>
        </div>
        <div>
          <div className="text-[10px] uppercase tracking-wider text-slate-400">Charge restante</div>
          <div className="text-sm font-bold text-slate-200">{formatWeight(metrics.remainingWeightKg)}</div>
        </div>
        <div>
          <div className="text-[10px] uppercase tracking-wider text-slate-400 flex items-center gap-1">
            <BoxIcon className="size-3 text-sky-400" /> Colis affectés
          </div>
          <div className="text-sm font-bold">{metrics.parcelCount}</div>
        </div>
      </div>
    </div>
  );
}

export default ContainerViewer3D;
