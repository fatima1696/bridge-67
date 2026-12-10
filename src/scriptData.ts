export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const TOTAL_FRAMES = 1740; // 58.0 seconds at 30 fps

export interface CaptionWord {
  word: string;
  startFrame: number;
  endFrame: number;
  highlight?: 'gold' | 'red' | 'green' | 'cyan';
}

export interface CalloutSpec {
  id: string;
  startFrame: number;
  endFrame: number;
  xPercent: number; // Screen X %
  yPercent: number; // Screen Y % (kept in upper 2/3 above captions)
  title: string;
  metric: string;
  tone: 'neutral' | 'gold' | 'red' | 'green' | 'cyan';
  badge?: 'pass' | 'fail';
}

export interface ShotCue {
  name: string;
  startFrame: number;
  endFrame: number;
  camPos: [number, number, number];
  lookAt: [number, number, number];
  fov: number;
  cutawayFactor: number; // 0 = solid exterior, 1 = translucent engineering cutaway
  swayAmplitude: number; // Lateral deck sway in scene units
  syncRatio: number; // 0 = random pedestrian steps, 1 = 100% phase-locked skater gait
  dampersActive: boolean;
  resonanceRings: number; // 0..1 intensity
}

// Six-layer Shot Director choreography (continuous camera interpolation, no abrupt jump cuts)
export const SHOT_CUES: ShotCue[] = [
  {
    name: '01_EXTERIOR_OPENING_HOOK',
    startFrame: 0,
    endFrame: 210, // 0.0s - 7.0s
    camPos: [14, 7.5, 19],
    lookAt: [0, 1.8, 0],
    fov: 42,
    cutawayFactor: 0.0,
    swayAmplitude: 0.05,
    syncRatio: 0.1,
    dampersActive: false,
    resonanceRings: 0.0,
  },
  {
    name: '02_CROWD_LOADING_TRACK',
    startFrame: 210,
    endFrame: 420, // 7.0s - 14.0s
    camPos: [5.5, 3.6, 11.5],
    lookAt: [0, 1.5, -1.5],
    fov: 38,
    cutawayFactor: 0.15,
    swayAmplitude: 0.18,
    syncRatio: 0.35,
    dampersActive: false,
    resonanceRings: 0.25,
  },
  {
    name: '03_FEEDBACK_LOOP_MACRO_SWAY',
    startFrame: 420,
    endFrame: 750, // 14.0s - 25.0s
    camPos: [0.0, 2.2, 8.2],
    lookAt: [0, 1.35, 0],
    fov: 34,
    cutawayFactor: 0.3,
    swayAmplitude: 0.58,
    syncRatio: 1.0,
    dampersActive: false,
    resonanceRings: 1.0,
  },
  {
    name: '04_CLOSURE_AND_7CM_CALLOUT',
    startFrame: 750,
    endFrame: 960, // 25.0s - 32.0s
    camPos: [-6.5, 4.8, 12.0],
    lookAt: [0, 1.4, 0],
    fov: 40,
    cutawayFactor: 0.5,
    swayAmplitude: 0.65,
    syncRatio: 1.0,
    dampersActive: false,
    resonanceRings: 0.85,
  },
  {
    name: '05_CUTAWAY_DIAGNOSTIC_TEST',
    startFrame: 960,
    endFrame: 1230, // 32.0s - 41.0s
    camPos: [4.2, 1.6, 7.6],
    lookAt: [0, 0.85, 0],
    fov: 35,
    cutawayFactor: 1.0,
    swayAmplitude: 0.42,
    syncRatio: 0.8,
    dampersActive: false,
    resonanceRings: 0.9,
  },
  {
    name: '06_DAMPER_RETROFIT_CURE',
    startFrame: 1230,
    endFrame: 1530, // 41.0s - 51.0s
    camPos: [2.8, 0.9, 6.2],
    lookAt: [0, 0.65, 0],
    fov: 33,
    cutawayFactor: 1.0,
    swayAmplitude: 0.03,
    syncRatio: 0.15,
    dampersActive: true,
    resonanceRings: 0.15,
  },
  {
    name: '07_REOPENING_PAYOFF_PULLOUT',
    startFrame: 1530,
    endFrame: 1740, // 51.0s - 58.0s
    camPos: [12.5, 6.5, 17.5],
    lookAt: [0, 1.6, 0],
    fov: 42,
    cutawayFactor: 0.25,
    swayAmplitude: 0.015,
    syncRatio: 0.05,
    dampersActive: true,
    resonanceRings: 0.0,
  },
];

// Technical measurement callouts (upper 2/3 safe zone)
export const CALLOUTS: CalloutSpec[] = [
  {
    id: 'opening-date',
    startFrame: 95,
    endFrame: 215,
    xPercent: 50,
    yPercent: 18,
    title: 'MILLENNIUM BRIDGE • LONDON',
    metric: 'JUNE 10, 2000 • SPAN 320 m / 1,050 ft',
    tone: 'neutral',
  },
  {
    id: 'crowd-load',
    startFrame: 225,
    endFrame: 350,
    xPercent: 50,
    yPercent: 18,
    title: 'OPENING DAY CROWD LOAD',
    metric: '90,000 TOTAL • 2,000 SIMULTANEOUS',
    tone: 'gold',
  },
  {
    id: 'feedback-loop',
    startFrame: 460,
    endFrame: 630,
    xPercent: 50,
    yPercent: 17,
    title: 'SYNCHRONOUS LATERAL EXCITATION',
    metric: 'GAIT FREQUENCY ≈ 0.8–1.0 Hz RESONANCE',
    tone: 'cyan',
  },
  {
    id: 'sway-amplitude',
    startFrame: 640,
    endFrame: 785,
    xPercent: 50,
    yPercent: 18,
    title: 'LATERAL DECK DISPLACEMENT',
    metric: '±70 mm / 2.75 in SIDEWAYS SWAY',
    tone: 'red',
    badge: 'fail',
  },
  {
    id: 'bridge-closed',
    startFrame: 795,
    endFrame: 945,
    xPercent: 50,
    yPercent: 18,
    title: 'CLOSED AFTER 48 HOURS',
    metric: 'JUNE 12, 2000 • CRITICAL THRESHOLD: ~160 PEOPLE',
    tone: 'red',
    badge: 'fail',
  },
  {
    id: 'test-crowd',
    startFrame: 1080,
    endFrame: 1225,
    xPercent: 50,
    yPercent: 17,
    title: 'ARUP DIAGNOSTIC CROWD TEST',
    metric: '160–275 PEDESTRIANS TRIGGER INSTABILITY',
    tone: 'gold',
  },
  {
    id: 'damper-system',
    startFrame: 1265,
    endFrame: 1475,
    xPercent: 50,
    yPercent: 17,
    title: 'VISCOUS + TUNED MASS DAMPERS',
    metric: '37 FLUID VISCOUS + 52 TUNED MASS UNITS',
    tone: 'green',
    badge: 'pass',
  },
  {
    id: 'reopened-steady',
    startFrame: 1510,
    endFrame: 1715,
    xPercent: 50,
    yPercent: 18,
    title: 'REOPENED STEADY • FEB 22, 2002',
    metric: '700-ENGINEER LOAD TEST PASSED',
    tone: 'green',
    badge: 'pass',
  },
];

// Full verbatim script broken into timed phrases & word-by-word captions
interface ScriptPhrase {
  startSec: number;
  endSec: number;
  text: string;
  highlights?: Record<string, 'gold' | 'red' | 'green' | 'cyan'>;
}

const SCRIPT_PHRASES: ScriptPhrase[] = [
  { startSec: 0.0, endSec: 3.1, text: "London's Millennium Bridge started moving on its first day,", highlights: { Millennium: 'cyan', moving: 'gold' } },
  { startSec: 3.1, endSec: 6.2, text: 'and the harder people tried to steady themselves, the worse it got.', highlights: { worse: 'red' } },
  { startSec: 6.4, endSec: 8.2, text: 'It was June 10, 2000.', highlights: { '2000.': 'cyan' } },
  { startSec: 8.3, endSec: 11.4, text: 'The bridge was brand new, thin and sleek, and the designers were proud of it.', highlights: { sleek,: 'cyan' } },
  { startSec: 11.5, endSec: 15.0, text: 'About 90,000 people crossed that day, with up to 2,000 on it at once.', highlights: { '90,000': 'gold', '2,000': 'gold' } },
  { startSec: 15.2, endSec: 18.2, text: 'At first, it felt solid. Then it swayed sideways, only a little.', highlights: { solid.: 'green', swayed: 'gold' } },
  { startSec: 18.3, endSec: 21.6, text: 'People felt it under their feet and stepped wider to stay balanced.', highlights: { wider: 'gold' } },
  { startSec: 21.7, endSec: 25.2, text: 'A few steps landed in the same rhythm by chance, and those steps pushed the bridge the same way.', highlights: { rhythm: 'cyan', pushed: 'gold' } },
  { startSec: 25.3, endSec: 28.4, text: 'So the sway grew, and the growing sway pulled more people into the same rhythm.', highlights: { grew,: 'red', rhythm.: 'cyan' } },
  { startSec: 28.5, endSec: 31.6, text: 'Now the whole crowd stepped as one, like skaters on ice, feet wide apart.', highlights: { one,: 'gold', skaters: 'cyan' } },
  { startSec: 31.7, endSec: 35.0, text: 'The bridge moved only about 7 centimeters, yet that was enough to throw everyone off balance.', highlights: { '7': 'red', centimeters,: 'red' } },
  { startSec: 35.1, endSec: 37.6, text: 'And nobody even noticed they were walking in sync.', highlights: { sync.: 'cyan' } },
  { startSec: 37.8, endSec: 39.6, text: 'Two days later, the bridge closed.', highlights: { closed.: 'red' } },
  { startSec: 39.7, endSec: 42.1, text: 'The steel was plenty strong, so what actually went wrong?', highlights: { strong,: 'green', wrong?': 'red' } },
  { startSec: 42.2, endSec: 47.6, text: "Because the bridge was low, wide, and flexible, its natural sideways sway matched the rhythm of people walking, and engineers had never accounted for how a crowd could lock into that motion and feed it through a feedback loop.", highlights: { flexible,: 'gold', feedback: 'red', loop.': 'red' } },
  { startSec: 47.7, endSec: 51.3, text: 'When engineers tested it with crowds of up to 275 people, they found about 160 people could be enough to start the wobble.', highlights: { '275': 'gold', '160': 'red', wobble.': 'red' } },
  { startSec: 51.4, endSec: 54.4, text: 'Making the bridge stiffer would have ruined its sleek design, so they added dampers to soak up the sideways energy before it could build.', highlights: { dampers: 'green', energy: 'cyan' } },
  { startSec: 54.5, endSec: 56.4, text: 'After almost two years closed, 700 engineers walked the bridge to test the fix.', highlights: { '700': 'green', fix.': 'green' } },
  { startSec: 56.4, endSec: 58.0, text: 'In February 2002, it reopened, and it stayed steady. Nobody pushed the bridge on purpose. The crowd was the cause, the feedback loop was what went wrong, and the dampers were the cure.', highlights: { steady.': 'green', cure.': 'green' } },
];

export const CAPTION_WORDS: CaptionWord[] = SCRIPT_PHRASES.flatMap((phrase) => {
  const words = phrase.text.split(/\s+/).filter(Boolean);
  const startF = Math.round(phrase.startSec * FPS);
  const endF = Math.round(phrase.endSec * FPS);
  const totalF = Math.max(1, endF - startF);
  return words.map((word, idx) => {
    const wStart = startF + Math.floor((idx / words.length) * totalF);
    const wEnd = startF + Math.floor(((idx + 1) / words.length) * totalF);
    return {
      word,
      startFrame: wStart,
      endFrame: Math.max(wStart + 1, wEnd),
      highlight: phrase.highlights?.[word],
    };
  });
});

export function getActivePhraseWords(frame: number): { words: CaptionWord[]; activeIndex: number } | null {
  for (const phrase of SCRIPT_PHRASES) {
    const startF = Math.round(phrase.startSec * FPS);
    const endF = Math.round(phrase.endSec * FPS);
    if (frame >= startF && frame <= endF) {
      const words = phrase.text.split(/\s+/).filter(Boolean);
      const totalF = Math.max(1, endF - startF);
      const built: CaptionWord[] = words.map((word, idx) => {
        const wStart = startF + Math.floor((idx / words.length) * totalF);
        const wEnd = startF + Math.floor(((idx + 1) / words.length) * totalF);
        return {
          word,
          startFrame: wStart,
          endFrame: Math.max(wStart + 1, wEnd),
          highlight: phrase.highlights?.[word],
        };
      });
      const activeIndex = built.findIndex((w) => frame >= w.startFrame && frame <= w.endFrame);
      return { words: built, activeIndex: activeIndex === -1 ? built.length - 1 : activeIndex };
    }
  }
  return null;
}
