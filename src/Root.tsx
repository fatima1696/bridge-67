import React from 'react';
import { Composition } from 'remotion';
import { MillenniumBridgeComposition } from './Composition';
import { TOTAL_FRAMES, FPS, WIDTH, HEIGHT } from './scriptData';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="MillenniumBridge"
        component={MillenniumBridgeComposition}
        durationInFrames={TOTAL_FRAMES}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
    </>
  );
};
