import React, { useMemo } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { useCurrentFrame, interpolate, Easing } from 'remotion';
import { SHOT_CUES, FPS } from '../scriptData';
import { getToonGradientMap } from './CelMaterial';

const PALETTE = {
  skyTop: '#DCE7F3',
  river: '#5C85A6',
  riverWave: '#7EA5C4',
  deckNeutral: '#94A3B8',
  deckWarn: '#F5B700',
  deckDanger: '#E63946',
  deckSafe: '#2EC4B6',
  pierConcrete: '#CBD5E1',
  steelCable: '#334155',
  outriggerArm: '#475569',
  damperRed: '#E63946',
  damperGreen: '#2EC4B6',
  damperGold: '#F5B700',
  energyCyan: '#00F5D4',
  ink: '#11161F',
};

interface PedestrianData {
  id: number;
  zBase: number;
  xBase: number;
  phaseOffset: number;
  speed: number;
  shirtColor: string;
}

const SHIRT_COLORS = ['#3B82F6', '#F97316', '#8B5CF6', '#EC4899', '#14B8A6', '#EAB308', '#64748B'];

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function getInterpolatedShotState(frame: number) {
  let current = SHOT_CUES[0];
  for (const cue of SHOT_CUES) {
    if (frame >= cue.startFrame && frame <= cue.endFrame) {
      current = cue;
      break;
    }
  }
  const idx = SHOT_CUES.indexOf(current);
  const next = SHOT_CUES[Math.min(SHOT_CUES.length - 1, idx + 1)];
  const rawProgress =
    (frame - current.startFrame) / Math.max(1, current.endFrame - current.startFrame);
  // Smooth ease-in-out glide across each shot window
  const t = Easing.inOut(Easing.cubic)(Math.min(1, Math.max(0, rawProgress)));

  return {
    camPos: [
      lerp(current.camPos[0], next.camPos[0], t * 0.65),
      lerp(current.camPos[1], next.camPos[1], t * 0.65),
      lerp(current.camPos[2], next.camPos[2], t * 0.65),
    ] as [number, number, number],
    lookAt: [
      lerp(current.lookAt[0], next.lookAt[0], t * 0.65),
      lerp(current.lookAt[1], next.lookAt[1], t * 0.65),
      lerp(current.lookAt[2], next.lookAt[2], t * 0.65),
    ] as [number, number, number],
    fov: lerp(current.fov, next.fov, t * 0.65),
    cutawayFactor: lerp(current.cutawayFactor, next.cutawayFactor, t),
    swayAmplitude: lerp(current.swayAmplitude, next.swayAmplitude, t),
    syncRatio: lerp(current.syncRatio, next.syncRatio, t),
    dampersActive: current.dampersActive,
    resonanceRings: lerp(current.resonanceRings, next.resonanceRings, t),
  };
}

export const BridgeScene: React.FC = () => {
  const frame = useCurrentFrame();
  const timeSec = frame / FPS;
  const { camera } = useThree();
  const gradientMap = useMemo(() => getToonGradientMap(), []);

  const state = getInterpolatedShotState(frame);

  // Natural lateral vibration frequency (~0.9 Hz for Millennium Bridge first lateral mode)
  const omega = 2 * Math.PI * 0.9;
  const swayX = Math.sin(timeSec * omega) * state.swayAmplitude;
  const swayVelocity = Math.cos(timeSec * omega) * state.swayAmplitude;

  // Deterministic crowd of 44 stylized cel-shaded pedestrians on the main span
  const pedestrians = useMemo<PedestrianData[]>(() => {
    const list: PedestrianData[] = [];
    for (let i = 0; i < 44; i++) {
      const pseudo1 = Math.sin(i * 12.9898) * 43758.5453;
      const r1 = pseudo1 - Math.floor(pseudo1);
      const pseudo2 = Math.sin(i * 78.233) * 43758.5453;
      const r2 = pseudo2 - Math.floor(pseudo2);
      list.push({
        id: i,
        zBase: -13 + (i / 44) * 26,
        xBase: (r1 - 0.5) * 2.1,
        phaseOffset: r2 * Math.PI * 2,
        speed: 0.75 + r1 * 0.45,
        shirtColor: SHIRT_COLORS[i % SHIRT_COLORS.length],
      });
    }
    return list;
  }, []);

  // Update Three.js camera deterministically every frame
  useFrame(() => {
    camera.position.set(state.camPos[0], state.camPos[1], state.camPos[2]);
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = state.fov;
      camera.updateProjectionMatrix();
    }
    camera.lookAt(state.lookAt[0], state.lookAt[1], state.lookAt[2]);
  });

  // Color-coding deck state: neutral slate -> warning gold -> danger red -> cured green
  const deckColor = useMemo(() => {
    if (state.dampersActive) return PALETTE.deckSafe;
    if (state.swayAmplitude > 0.45) return PALETTE.deckDanger;
    if (state.swayAmplitude > 0.14) return PALETTE.deckWarn;
    return PALETTE.deckNeutral;
  }, [state.dampersActive, state.swayAmplitude]);

  const deckOpacity = interpolate(state.cutawayFactor, [0, 1], [1.0, 0.38]);

  return (
    <>
      <color attach="background" args={[PALETTE.skyTop]} />
      <fog attach="fog" args={[PALETTE.skyTop, 28, 62]} />

      {/* Three-point cel-shading light rig */}
      <hemisphereLight args={['#FFFFFF', '#64748B', 0.85]} />
      <directionalLight
        position={[12, 22, 14]}
        intensity={2.4}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={18}
        shadow-camera-bottom={-18}
        shadow-bias={-0.0005}
      />
      <directionalLight position={[-10, 8, -12]} intensity={0.65} color="#BAE6FD" />

      {/* River Thames Stylized Cel-Shaded Water Plane */}
      <group position={[0, -2.4, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[120, 120]} />
          <meshToonMaterial color={PALETTE.river} gradientMap={gradientMap} />
        </mesh>
        {/* Stylized water ripple bands */}
        {[-18, -10, -2, 6, 14].map((zOff, idx) => (
          <mesh
            key={idx}
            position={[Math.sin(timeSec * 0.8 + idx) * 0.6, 0.02, zOff]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <planeGeometry args={[46, 0.22]} />
            <meshBasicMaterial color={PALETTE.riverWave} />
          </mesh>
        ))}
      </group>

      {/* Y-Shaped Concrete River Piers (Fixed Ground Reference) */}
      {[-9.5, 9.5].map((pierZ, idx) => (
        <group key={idx} position={[0, -2.4, pierZ]}>
          {/* Main vertical caisson */}
          <mesh position={[0, 1.5, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.4, 3.0, 1.1]} />
            <meshToonMaterial color={PALETTE.pierConcrete} gradientMap={gradientMap} />
          </mesh>
          <mesh position={[0, 1.5, 0]} scale={[1.04, 1.01, 1.05]}>
            <boxGeometry args={[1.4, 3.0, 1.1]} />
            <meshBasicMaterial color={PALETTE.ink} side={THREE.BackSide} />
          </mesh>
          {/* Left & Right Y-Arm Struts supporting the lateral suspension cables */}
          {[-1, 1].map((side) => (
            <group key={side} position={[side * 1.15, 2.75, 0]} rotation={[0, 0, -side * 0.52]}>
              <mesh castShadow>
                <boxGeometry args={[0.38, 1.75, 0.45]} />
                <meshToonMaterial color={PALETTE.pierConcrete} gradientMap={gradientMap} />
              </mesh>
              <mesh scale={[1.12, 1.03, 1.1]}>
                <boxGeometry args={[0.38, 1.75, 0.45]} />
                <meshBasicMaterial color={PALETTE.ink} side={THREE.BackSide} />
              </mesh>
            </group>
          ))}
        </group>
      ))}

      {/* DYNAMIC LATERAL DECK & TRANSVERSE OUTRIGGER ASSEMBLY (Oscillates along X) */}
      <group position={[swayX, 1.05, 0]}>
        {/* Sleek 4m-wide Aluminum/Steel Bridge Deck (Translucent in Cutaway Mode) */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[3.2, 0.24, 32]} />
          <meshToonMaterial
            color={deckColor}
            gradientMap={gradientMap}
            transparent={state.cutawayFactor > 0.05}
            opacity={deckOpacity}
          />
        </mesh>
        {/* Crisp Cel Outline around Bridge Deck */}
        <mesh scale={[1.025, 1.18, 1.003]}>
          <boxGeometry args={[3.2, 0.24, 32]} />
          <meshBasicMaterial color={PALETTE.ink} side={THREE.BackSide} />
        </mesh>

        {/* Glass & Stainless Steel Handrails */}
        {[-1.52, 1.52].map((railX, rIdx) => (
          <group key={rIdx} position={[railX, 0.42, 0]}>
            <mesh>
              <boxGeometry args={[0.06, 0.07, 32]} />
              <meshToonMaterial color="#E2E8F0" gradientMap={gradientMap} />
            </mesh>
            <mesh position={[0, -0.22, 0]}>
              <boxGeometry args={[0.02, 0.42, 32]} />
              <meshBasicMaterial color="#BAE6FD" transparent opacity={0.32} />
            </mesh>
          </group>
        ))}

        {/* Transverse Steel Outrigger Arms every 2.5m (Connecting deck to out-board cables) */}
        {Array.from({ length: 13 }).map((_, i) => {
          const zPos = -15 + i * 2.5;
          return (
            <group key={i} position={[0, -0.14, zPos]}>
              <mesh castShadow>
                <boxGeometry args={[4.4, 0.14, 0.22]} />
                <meshToonMaterial color={PALETTE.outriggerArm} gradientMap={gradientMap} />
              </mesh>
              <mesh scale={[1.015, 1.25, 1.2]}>
                <boxGeometry args={[4.4, 0.14, 0.22]} />
                <meshBasicMaterial color={PALETTE.ink} side={THREE.BackSide} />
              </mesh>
            </group>
          );
        })}

        {/* Lateral Suspension Cables along Outrigger Tips */}
        {[-2.15, 2.15].map((cableX, cIdx) => (
          <mesh key={cIdx} position={[cableX, -0.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.065, 0.065, 32, 12]} />
            <meshToonMaterial color={PALETTE.steelCable} gradientMap={gradientMap} />
          </mesh>
        ))}

        {/* UNDER-DECK ENGINEERING CUTAWAY: Viscous & Tuned Mass Dampers */}
        <group position={[0, -0.45, 0]}>
          {[-6.5, -3.2, 0, 3.2, 6.5].map((zDamp, dIdx) => {
            const pistonStroke = state.dampersActive
              ? Math.sin(timeSec * omega + Math.PI * 0.5) * 0.22
              : 0;
            const unitColor = state.dampersActive ? PALETTE.damperGreen : PALETTE.damperRed;

            return (
              <group key={dIdx} position={[0, 0, zDamp]}>
                {/* Chevron Brace Frame */}
                <mesh position={[-0.65, 0.12, 0]} rotation={[0, 0, 0.45]}>
                  <boxGeometry args={[0.1, 0.85, 0.12]} />
                  <meshToonMaterial color={unitColor} gradientMap={gradientMap} />
                </mesh>
                <mesh position={[0.65, 0.12, 0]} rotation={[0, 0, -0.45]}>
                  <boxGeometry args={[0.1, 0.85, 0.12]} />
                  <meshToonMaterial color={unitColor} gradientMap={gradientMap} />
                </mesh>

                {/* Fluid Viscous Damper Cylinder */}
                <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.14, 0.14, 1.15, 16]} />
                  <meshToonMaterial color={unitColor} gradientMap={gradientMap} />
                </mesh>
                <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1.15, 1.03, 1.15]}>
                  <cylinderGeometry args={[0.14, 0.14, 1.15, 16]} />
                  <meshBasicMaterial color={PALETTE.ink} side={THREE.BackSide} />
                </mesh>

                {/* Sliding Hydraulic Piston Rod */}
                <mesh position={[pistonStroke, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.06, 0.06, 1.65, 12]} />
                  <meshToonMaterial color={PALETTE.damperGold} gradientMap={gradientMap} />
                </mesh>

                {/* Tuned Mass Damper (TMD) Counter-Inertia Block */}
                <mesh position={[-pistonStroke * 1.4, -0.28, 0]}>
                  <boxGeometry args={[0.65, 0.2, 0.42]} />
                  <meshToonMaterial
                    color={state.dampersActive ? PALETTE.damperGreen : '#64748B'}
                    gradientMap={gradientMap}
                  />
                </mesh>
              </group>
            );
          })}
        </group>

        {/* INVISIBLE FORCE VISUALIZATION: Translucent Cyan Concentric Resonance Rings */}
        {state.resonanceRings > 0.02 && (
          <group position={[0, 0.18, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            {[1.4, 2.3, 3.2, 4.1].map((baseR, ringIdx) => {
              const pulse = ((timeSec * 1.35 + ringIdx * 0.25) % 1);
              const radius = baseR + pulse * 0.8;
              const ringOpacity = (1 - pulse) * 0.65 * state.resonanceRings;
              return (
                <mesh key={ringIdx}>
                  <ringGeometry args={[radius - 0.07, radius, 48]} />
                  <meshBasicMaterial
                    color={state.dampersActive ? PALETTE.damperGreen : PALETTE.energyCyan}
                    transparent
                    opacity={ringOpacity}
                    side={THREE.DoubleSide}
                  />
                </mesh>
              );
            })}
          </group>
        )}

        {/* PEDESTRIAN CROWD: Phase-Locking from Random Walk to Wide-Stance Ice-Skater Gait */}
        {pedestrians.map((p) => {
          const zWalk = ((p.zBase + timeSec * p.speed + 14) % 28) - 14;
          // Blend individual random gait phase with the bridge's synchronous lateral frequency
          const randomPhase = timeSec * 5.2 + p.phaseOffset;
          const lockedPhase = timeSec * omega;
          const blendedPhase = lerp(randomPhase, lockedPhase, state.syncRatio);

          // Wide-stance lateral footwork ("like skaters on ice, feet wide apart")
          const stanceSpread = lerp(0.11, 0.34, state.syncRatio);
          const lateralStep = Math.sin(blendedPhase) * stanceSpread;
          const bodyRoll = -Math.sin(blendedPhase) * lerp(0.04, 0.24, state.syncRatio);
          const verticalBob = Math.abs(Math.cos(blendedPhase)) * 0.05;

          return (
            <group
              key={p.id}
              position={[p.xBase + lateralStep * 0.45, 0.12 + verticalBob, zWalk]}
              rotation={[0, 0, bodyRoll]}
            >
              {/* Torso */}
              <mesh position={[0, 0.56, 0]} castShadow>
                <capsuleGeometry args={[0.13, 0.28, 6, 12]} />
                <meshToonMaterial color={p.shirtColor} gradientMap={gradientMap} />
              </mesh>
              <mesh position={[0, 0.56, 0]} scale={[1.14, 1.06, 1.14]}>
                <capsuleGeometry args={[0.13, 0.28, 6, 12]} />
                <meshBasicMaterial color={PALETTE.ink} side={THREE.BackSide} />
              </mesh>

              {/* Head */}
              <mesh position={[0, 0.92, 0]} castShadow>
                <sphereGeometry args={[0.11, 12, 12]} />
                <meshToonMaterial color="#FDE68A" gradientMap={gradientMap} />
              </mesh>
              <mesh position={[0, 0.92, 0]} scale={[1.15, 1.15, 1.15]}>
                <sphereGeometry args={[0.11, 12, 12]} />
                <meshBasicMaterial color={PALETTE.ink} side={THREE.BackSide} />
              </mesh>

              {/* Left & Right Legs widening during synchronous excitation */}
              {[-1, 1].map((legSide) => (
                <mesh
                  key={legSide}
                  position={[legSide * (0.07 + stanceSpread * 0.35), 0.2, 0]}
                  rotation={[0, 0, -legSide * stanceSpread * 0.7]}
                >
                  <cylinderGeometry args={[0.045, 0.04, 0.36, 8]} />
                  <meshToonMaterial color="#1E293B" gradientMap={gradientMap} />
                </mesh>
              ))}
            </group>
          );
        })}
      </group>
    </>
  );
};
