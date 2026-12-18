import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useCallback,
} from 'react';
import { flushSync } from 'react-dom';

export interface TimelineState {
  frame: number;
  fps: number;
  time: number;
  totalFrames: number;
  durationSec: number;
  progress: number;
  isHeadlessRender: boolean;
}

const TimelineContext = createContext<TimelineState>({
  frame: 0,
  fps: 60,
  time: 0,
  totalFrames: 600,
  durationSec: 10,
  progress: 0,
  isHeadlessRender: false,
});

export function useTimeline(): TimelineState {
  return useContext(TimelineContext);
}

declare global {
  interface Window {
    __SET_FRAME__?: (frame: number, fps?: number) => Promise<void>;
    __TOTAL_FRAMES__?: number;
    __FPS__?: number;
    __STUDIO_READY__?: boolean;
  }
}

interface TimelineControllerProps {
  totalFrames: number;
  fps?: number;
  children: React.ReactNode;
}

export const TimelineController: React.FC<TimelineControllerProps> = ({
  totalFrames,
  fps: defaultFps = 60,
  children,
}) => {
  const isHeadlessRender =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).has('render');

  const isFastRender =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).has('fast');

  const [frame, setFrame] = useState(0);
  const [fps, setFps] = useState(defaultFps);
  const rafRef = useRef<number | null>(null);

  // Expose deterministic frame clock on window for Playwright
  const setDeterministicFrame = useCallback(
    async (nextFrame: number, nextFps?: number) => {
      flushSync(() => {
        setFrame(nextFrame);
        if (nextFps && nextFps > 0) {
          setFps(nextFps);
        }
      });

      if (isFastRender) {
        // Force synchronous style/layout flush + single rAF for fast DOM/CSS composition
        void document.body.offsetHeight;
        await new Promise<void>((resolve) => {
          requestAnimationFrame(() => resolve());
        });
      } else {
        // Wait two animation frames so React + Three.js Canvas paint completely
        await new Promise<void>((resolve) => {
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              resolve();
            });
          });
        });
      }
    },
    [isFastRender]
  );

  useEffect(() => {
    document.body.classList.toggle('is-headless-render', isHeadlessRender);
    window.__TOTAL_FRAMES__ = totalFrames;
    window.__FPS__ = defaultFps;
    window.__SET_FRAME__ = setDeterministicFrame;
    window.__STUDIO_READY__ = true;

    return () => {
      delete window.__SET_FRAME__;
      delete window.__TOTAL_FRAMES__;
      delete window.__FPS__;
      delete window.__STUDIO_READY__;
    };
  }, [totalFrames, defaultFps, setDeterministicFrame]);

  // Interactive preview playback when not in headless render mode
  useEffect(() => {
    if (isHeadlessRender) return;

    let startTs: number | null = null;
    const tick = (now: number) => {
      if (startTs === null) startTs = now;
      const elapsedSec = (now - startTs) / 1000;
      const nextFrame = Math.floor(elapsedSec * defaultFps) % totalFrames;
      setFrame(nextFrame);
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [isHeadlessRender, defaultFps, totalFrames]);

  const time = frame / fps;
  const durationSec = totalFrames / fps;
  const progress = totalFrames > 1 ? frame / (totalFrames - 1) : 0;

  return (
    <TimelineContext.Provider
      value={{
        frame,
        fps,
        time,
        totalFrames,
        durationSec,
        progress,
        isHeadlessRender,
      }}
    >
      {children}
    </TimelineContext.Provider>
  );
};
