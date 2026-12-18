export interface ArabicSfxCue {
  id: string;
  /** Path relative to public/audio/sfx/ */
  file: string;
  /** Exact frame @ 60fps */
  frame: number;
  /** Exact timestamp in seconds */
  timeSec: number;
  /** Gain in dB relative to mastered voiceover */
  gainDb: number;
  /** Playback rate multiplier (also shifts pitch cleanly) */
  playbackRate?: number;
  /** Optional high-pass filter cutoff in Hz */
  highpassHz?: number;
  /** Optional low-pass filter cutoff in Hz */
  lowpassHz?: number;
  /** Optional band-pass range [lowHz, highHz] */
  bandpassHz?: [number, number];
  /** Optional start trim offset in seconds */
  trimStartSec?: number;
  /** Optional clip duration in seconds */
  durationSec?: number;
  /** Optional fade-in duration in seconds */
  fadeInSec?: number;
  /** Optional fade-out duration in seconds */
  fadeOutSec?: number;
  description: string;
}

/**
 * Voiceover-Locked After-Effects SFX Mix (`ARABIC_SFX_CUE_MAP`):
 * Integrates the 6 curated SFX files + physical CrystalCoreOrb cues synced to
 * exact measured speech bursts in exports/reel-ar/voiceover-ar-mastered-only.wav.
 */
export const ARABIC_SFX_CUE_MAP: ArabicSfxCue[] = [
  // 0. Trimmed Single_muted_mechani_#4 (first crisp mechanical click ONLY: 0.105s -> 0.220s)
  {
    id: 'ar-b1-click-w1',
    file: 'Single_muted_mechani_#4-1797280157126.wav',
    frame: 30,
    timeSec: 0.5,
    gainDb: -22,
    trimStartSec: 0.105,
    durationSec: 0.115,
    fadeInSec: 0.004,
    fadeOutSec: 0.025,
    description: 'Trimmed first mechanical click on Beat 1 phrase 1',
  },
  {
    id: 'ar-b1-click-w2',
    file: 'Single_muted_mechani_#4-1797280157126.wav',
    frame: 87,
    timeSec: 1.45,
    gainDb: -22,
    playbackRate: 0.96,
    trimStartSec: 0.105,
    durationSec: 0.115,
    fadeInSec: 0.004,
    fadeOutSec: 0.025,
    description: 'Trimmed first mechanical click on Beat 1 "الباردة"',
  },
  {
    id: 'ar-b1-click-w3',
    file: 'Single_muted_mechani_#4-1797280157126.wav',
    frame: 161,
    timeSec: 2.68,
    gainDb: -22,
    playbackRate: 1.04,
    trimStartSec: 0.105,
    durationSec: 0.115,
    fadeInSec: 0.004,
    fadeOutSec: 0.025,
    description: 'Trimmed first mechanical click on Beat 1 "بتخسرك"',
  },
  {
    id: 'ar-b1-click-w4',
    file: 'Single_muted_mechani_#4-1797280157126.wav',
    frame: 198,
    timeSec: 3.3,
    gainDb: -22,
    playbackRate: 0.98,
    trimStartSec: 0.105,
    durationSec: 0.115,
    fadeInSec: 0.004,
    fadeOutSec: 0.025,
    description: 'Trimmed first mechanical click on Beat 1 "مبيعاتك"',
  },
  // Beat 1 Zoom-Out transition swipe into cold bot glass card
  {
    id: 'ar-b1-zoomout-swipe',
    file: 'swipe-digital-fast-vincent-color-film-swipe-06-6-0m01s.mp3',
    frame: 249,
    timeSec: 4.15,
    gainDb: -18,
    highpassHz: 180,
    lowpassHz: 6000,
    durationSec: 0.55,
    fadeOutSec: 0.25,
    description: 'Digital swipe on Beat 1 Zoom-Out revealing cold bot card',
  },
  // 3. futuristic-ui-positive-selection (Click 1: بوت. selection)
  {
    id: 'ar-b1-select-bot',
    file: 'futuristic-ui-positive-selection-davies-aguirre-2-2-00-00.mp3',
    frame: 294,
    timeSec: 4.9,
    gainDb: -17,
    playbackRate: 1.0,
    description: 'Selection Click 1 (+0st, 1.0x) on بوت. Figma box',
  },
  // 3. futuristic-ui-positive-selection (Click 2: 1 للأسعار selection)
  {
    id: 'ar-b1-select-price',
    file: 'futuristic-ui-positive-selection-davies-aguirre-2-2-00-00.mp3',
    frame: 344,
    timeSec: 5.74,
    gainDb: -17,
    playbackRate: 0.88,
    lowpassHz: 4000,
    description: 'Selection Click 2 (-2.2st, 0.88x, LP 4kHz) on 1 للأسعار',
  },
  // 4. kids-game-special-power-up (Cold bot card Voronoi crack/shatter onset)
  {
    id: 'ar-b1-card-shatter',
    file: 'kids-game-special-power-up-low-to-high-afterconnect.mp3',
    frame: 370,
    timeSec: 6.16,
    gainDb: -25,
    playbackRate: 0.841, // -3st
    highpassHz: 120,
    lowpassHz: 5500,
    fadeInSec: 0.18,
    fadeOutSec: 0.35,
    durationSec: 0.95,
    description: 'Heavily ducked & pitched (-3st, -25dB) cold bot card shatter',
  },
  // Physical Orb Cue: Beat 2 Core Reactor Overdrive
  {
    id: 'ar-b2-reactor-overdrive',
    file: 'foley/turbine-spin-up.wav',
    frame: 405,
    timeSec: 6.75,
    gainDb: -18,
    lowpassHz: 4500,
    description: 'Core Reactor charging inside Aura Flash V5 (Beat 2)',
  },
  // 1. ai-pulse-ui-sound (Optional whisper exiting Lens Portal into Beat 3A)
  {
    id: 'ar-b3a-portal-pulse',
    file: 'ai-pulse-ui-sound.wav',
    frame: 893,
    timeSec: 14.88,
    gainDb: -21,
    lowpassHz: 3500,
    durationSec: 0.75,
    fadeOutSec: 0.35,
    description: 'Subtle AI pulse exiting Lens Portal into Beat 3A (-21dB, LP 3.5kHz)',
  },
  // 6. ui-selection-hard-input (Beat 3B اليوم -> بعد 7 أيام pill flip)
  {
    id: 'ar-b3b-days-flip',
    file: 'ui-selection-hard-input-brukowskij-ui-selection-hard-and-wet-input-01-1-0m00s.mp3',
    frame: 1455,
    timeSec: 24.25,
    gainDb: -20,
    lowpassHz: 4800,
    description: 'Soft tactile wet UI accent on اليوم -> بعد 7 أيام pill flip',
  },
  // 1. ai-pulse-ui-sound (Primary: right as iPhone rises in Beat 3C)
  {
    id: 'ar-b3c-iphone-pulse',
    file: 'ai-pulse-ui-sound.wav',
    frame: 1733,
    timeSec: 28.88,
    gainDb: -15,
    durationSec: 0.85,
    fadeOutSec: 0.4,
    description: 'Primary AI pulse as iPhone rises in Beat 3C (-15dB, 0.4s fade-out)',
  },
  // 2. ElevenLabs_Rapid_digital_text_scrolling (Msg 1: Customer typing)
  {
    id: 'ar-b3c-dm-type-1',
    file: 'ElevenLabs_Rapid_digital_text_scrolling_sound,_high_speed_data_processing,_soft_futuristic_blips,_clean_sci-fi_.mp3',
    frame: 1743,
    timeSec: 29.05,
    gainDb: -24,
    playbackRate: 1.0,
    bandpassHz: [1200, 4500],
    durationSec: 0.45,
    fadeOutSec: 0.08,
    description: 'DM Msg 1 typing burst (+0st, 0.45s, BP 1.2-4.5kHz)',
  },
  // 2. ElevenLabs_Rapid_digital_text_scrolling (Msg 2: Agent "نفس مقاس L...")
  {
    id: 'ar-b3c-dm-type-2',
    file: 'ElevenLabs_Rapid_digital_text_scrolling_sound,_high_speed_data_processing,_soft_futuristic_blips,_clean_sci-fi_.mp3',
    frame: 1821,
    timeSec: 30.35,
    gainDb: -24,
    playbackRate: 0.866, // -2.5st warmer
    lowpassHz: 3800,
    durationSec: 0.55,
    fadeOutSec: 0.08,
    description: 'DM Msg 2 typing burst (-2.5st warmer, 0.55s, LP 3.8kHz)',
  },
  // 6. ui-selection-hard-input (IG pink heart reaction pop)
  {
    id: 'ar-b3c-heart-pop',
    file: 'ui-selection-hard-input-brukowskij-ui-selection-hard-and-wet-input-01-1-0m00s.mp3',
    frame: 1859,
    timeSec: 30.98,
    gainDb: -20,
    lowpassHz: 4800,
    description: 'Soft tactile wet UI accent on IG pink heart reaction pop',
  },
  // Trimmed mechanical click accents on Beat 3C DM message reveals
  {
    id: 'ar-b3c-click-m1',
    file: 'Single_muted_mechani_#4-1797280157126.wav',
    frame: 1741,
    timeSec: 29.02,
    gainDb: -22,
    trimStartSec: 0.105,
    durationSec: 0.115,
    fadeInSec: 0.004,
    fadeOutSec: 0.025,
    description: 'Trimmed first mechanical click on DM msg 1 reveal',
  },
  {
    id: 'ar-b3c-click-m3',
    file: 'Single_muted_mechani_#4-1797280157126.wav',
    frame: 1821,
    timeSec: 30.35,
    gainDb: -22,
    playbackRate: 1.03,
    trimStartSec: 0.105,
    durationSec: 0.115,
    fadeInSec: 0.004,
    fadeOutSec: 0.025,
    description: 'Trimmed first mechanical click on DM msg 3 reveal',
  },
  {
    id: 'ar-b3c-click-m4',
    file: 'Single_muted_mechani_#4-1797280157126.wav',
    frame: 1871,
    timeSec: 31.18,
    gainDb: -22,
    playbackRate: 1.06,
    trimStartSec: 0.105,
    durationSec: 0.115,
    fadeInSec: 0.004,
    fadeOutSec: 0.025,
    description: 'Trimmed first mechanical click on DM closing reply reveal',
  },
  // 2. ElevenLabs_Rapid_digital_text_scrolling (Msg 3: Customer "بدي إياها!")
  {
    id: 'ar-b3c-dm-type-3',
    file: 'ElevenLabs_Rapid_digital_text_scrolling_sound,_high_speed_data_processing,_soft_futuristic_blips,_clean_sci-fi_.mp3',
    frame: 1869,
    timeSec: 31.15,
    gainDb: -22,
    playbackRate: 1.122, // +2.0st crisper
    durationSec: 0.35,
    fadeOutSec: 0.08,
    description: 'DM Msg 3 typing burst (+2.0st crisper, 0.35s)',
  },
  // 3. futuristic-ui-positive-selection (Click 3: بدي إياها! lock)
  {
    id: 'ar-b3c-select-biddi',
    file: 'futuristic-ui-positive-selection-davies-aguirre-2-2-00-00.mp3',
    frame: 1890,
    timeSec: 31.5,
    gainDb: -17,
    playbackRate: 1.1,
    description: 'Selection Click 3 (+2.5st/1.10x) on بدي إياها! lock',
  },
  // Physical Orb Rebound Cues (Card 1 -> Card 2 -> Card 3)
  {
    id: 'ar-b3c-card1-rebound',
    file: 'foley/rebound-chime-01.wav',
    frame: 1923,
    timeSec: 32.05,
    gainDb: -16,
    description: 'Orb impact rebound chime 1 on Card 1 inside iPhone',
  },
  {
    id: 'ar-b3c-card2-rebound',
    file: 'foley/rebound-chime-02.wav',
    frame: 1983,
    timeSec: 33.05,
    gainDb: -16,
    description: 'Orb impact rebound chime 2 on Card 2 inside iPhone',
  },
  {
    id: 'ar-b3c-card3-rebound',
    file: 'foley/rebound-chime-03.wav',
    frame: 2046,
    timeSec: 34.1,
    gainDb: -16,
    description: 'Orb impact rebound chime 3 on Card 3 inside iPhone',
  },
  // 5. swipe-digital-fast (AutoAura logo petal lock)
  {
    id: 'ar-b4-petal-swipe',
    file: 'swipe-digital-fast-vincent-color-film-swipe-06-6-0m01s.mp3',
    frame: 2268,
    timeSec: 37.8,
    gainDb: -16,
    fadeOutSec: 0.4,
    durationSec: 1.05,
    description: 'Digital swipe on AutoAura petal lock before CTA whisper',
  },
  // Physical Orb Cue: Beat 4 Orbital Ignition
  {
    id: 'ar-b4-orbital-ignition',
    file: 'foley/crystal-core-ignition.wav',
    frame: 2304,
    timeSec: 38.4,
    gainDb: -18,
    description: 'Final orbital petal lock & crystal core ignition (Beat 4)',
  },
];
