import React from 'react';
import { AbsoluteFill } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { WIDTH, HEIGHT } from './scriptData';
import { BridgeScene } from './components/BridgeScene';
import { HudOverlay } from './components/HudOverlay';

export const MillenniumBridgeComposition: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#DCE7F3' }}>
      <ThreeCanvas
        width={WIDTH}
        height={HEIGHT}
        shadows
        dpr={[1, 2]}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        camera={{ position: [14, 7.5, 19], fov: 42, near: 0.1, far: 120 }}
      >
        <BridgeScene />
      </ThreeCanvas>
      <HudOverlay />
    </AbsoluteFill>
  );
};
