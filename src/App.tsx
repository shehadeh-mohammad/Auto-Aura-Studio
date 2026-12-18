import React, { useEffect, useState } from 'react';
import { TimelineController } from './engine/TimelineController';
import { StudioShowcase } from './compositions/StudioShowcase';
import { AutoAuraKineticReel } from './compositions/AutoAuraKineticReel';
import { AutoAuraArabicReel } from './reels/reel-ar/AutoAuraArabicReel';
import { ARABIC_REEL_TOTAL_FRAMES } from './reels/reel-ar/arabicTimeline';

export const App: React.FC = () => {
  const params =
    typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search)
      : new URLSearchParams();

  const isRenderMode = params.has('render');
  const comp = params.get('comp') ?? 'kinetic-reel';
  const reel = params.get('reel') ?? '';
  const isArabicReel = reel === 'ar' || comp === 'reel-ar';
  const isShowcase = !isArabicReel && comp === 'showcase';
  const totalFrames = isArabicReel
    ? ARABIC_REEL_TOTAL_FRAMES
    : isShowcase
      ? 600
      : 1940;

  const [scale, setScale] = useState(1);

  useEffect(() => {
    if (isRenderMode) {
      setScale(1);
      return;
    }

    const updateScale = () => {
      const s = Math.min(window.innerWidth / 1080, window.innerHeight / 1920);
      setScale(s);
    };

    updateScale();
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, [isRenderMode]);

  return (
    <TimelineController totalFrames={totalFrames} fps={60}>
      <div
        className="studio-stage"
        style={{
          transform: `scale(${scale})`,
          backgroundColor: isShowcase ? '#04060B' : '#000000',
        }}
      >
        {isArabicReel ? (
          <AutoAuraArabicReel />
        ) : isShowcase ? (
          <StudioShowcase />
        ) : (
          <AutoAuraKineticReel />
        )}
      </div>
    </TimelineController>
  );
};

export default App;
