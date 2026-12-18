import React from 'react';
import { useTimeline } from '../engine/TimelineController';
import { LiquidGlassLens } from '../templates/autoaura/LiquidGlassLens';
import { DarkSaaSChatEngine } from '../templates/autoaura/DarkSaaSChatEngine';
import { SketchToUIMorph } from '../templates/autoaura/SketchToUIMorph';
import {
  KineticCaptionEngine,
  CaptionCue,
} from '../templates/autoaura/KineticCaptionEngine';
import { AutoAuraOutro3D } from '../templates/autoaura/AutoAuraOutro3D';

const SHOWCASE_CUES: CaptionCue[] = [
  {
    word: 'SYSTEM_01 // REFRACTION',
    startSec: 0.15,
    endSec: 2.35,
    highlightColor: '#38BDF8',
    style: 'mono-tag',
  },
  {
    word: 'STOP SELLING TIME',
    startSec: 0.35,
    endSec: 1.4,
    highlightColor: '#FFFFFF',
    style: 'impact',
  },
  {
    word: 'LIQUID GLASS UI',
    startSec: 1.42,
    endSec: 2.45,
    highlightColor: '#38BDF8',
    style: 'glass-pill',
  },
  {
    word: 'INSTANT DM CLOSING',
    startSec: 2.65,
    endSec: 4.1,
    highlightColor: '#38BDF8',
    style: 'impact',
  },
  {
    word: 'AUTO PAYOUTS',
    startSec: 4.15,
    endSec: 5.4,
    highlightColor: '#10B981',
    style: 'glass-pill',
  },
  {
    word: '12FPS BLUEPRINT',
    startSec: 5.65,
    endSec: 6.45,
    highlightColor: '#94A3B8',
    style: 'mono-tag',
  },
  {
    word: 'SKETCH TO UI',
    startSec: 6.5,
    endSec: 7.9,
    highlightColor: '#38BDF8',
    style: 'impact',
  },
];

export const StudioShowcase: React.FC = () => {
  const { time } = useTimeline();

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        backgroundColor: '#04060B',
      }}
    >
      {/* Scene 1: 0.0s - 2.5s */}
      {time < 2.5 && (
        <LiquidGlassLens
          localTime={time}
          duration={2.5}
          title="LIQUID GLASS ENGINE"
          subtitle="IOR 1.45 • CHROMATIC REFRACTION"
          badge="AUTOAURA_OPTICS_01"
        />
      )}

      {/* Scene 2: 2.5s - 5.5s */}
      {time >= 2.5 && time < 5.5 && (
        <DarkSaaSChatEngine localTime={time - 2.5} />
      )}

      {/* Scene 3: 5.5s - 8.0s */}
      {time >= 5.5 && time < 8.0 && (
        <SketchToUIMorph localTime={time - 5.5} morphStartSec={0.85} />
      )}

      {/* Scene 4: 8.0s - 10.0s */}
      {time >= 8.0 && (
        <AutoAuraOutro3D localTime={time - 8.0} duration={2.0} />
      )}

      {/* Global Timestamp-Synced Kinetic Captions */}
      <KineticCaptionEngine
        currentTime={time}
        cues={SHOWCASE_CUES}
        position={time >= 2.5 && time < 5.5 ? 'upper' : 'upper'}
      />
    </div>
  );
};
