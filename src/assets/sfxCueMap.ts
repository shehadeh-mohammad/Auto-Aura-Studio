export interface SfxCue {
  id: string;
  /** Path relative to public/audio/sfx/ */
  file: string;
  /** Exact frame @ 60fps */
  frame: number;
  /** Exact timestamp in seconds */
  timeSec: number;
  /** Gain in dB relative to voiceover (-11dB to -19dB) */
  gainDb: number;
  /** Playback rate multiplier (1.00 = base, 1.06 = +2st, 1.12 = +4st) */
  playbackRate?: number;
  /** Optional warm low-pass filter cutoff in Hz (e.g. 4500) */
  lowpassHz?: number;
  description: string;
}

/**
 * Balanced Studio SFX Choreography (`SFX_CUE_MAP`):
 * - Air transitions, progressive channel pops, `ai-core-lock-deep.mp3`,
 *   `voice-stage-shimmer.mp3`, and milestone confirmations boosted to -11dB..-14dB.
 * - Progressive harmonic pitch climb across channels:
 *   Instagram (1.00x) -> WhatsApp (+2st / 1.06x, -13dB) -> Messenger (+4st / 1.12x, -12dB).
 */
export const SFX_CUE_MAP: SfxCue[] = [
  // Beat 1: Spatial Hook & Delayed F308 Glass Card Shatter (F0 - F335)
  {
    id: 'b1-word-fake-tap',
    file: 'Ultra-clean_Apple_Ta_#4-1797279870822.wav',
    frame: 36,
    timeSec: 0.60,
    gainDb: -15,
    description: 'Apple Taptic tap on "Fake-sounding" macro lock',
  },
  {
    id: 'b1-word-bots-select',
    file: 'Single_muted_mechani_#4-1797280157126.wav',
    frame: 74,
    timeSec: 1.23,
    gainDb: -14,
    description: 'Muted mechanical click as cursor locks amber box on "bots"',
  },
  {
    id: 'b1-camera-whip-down',
    file: 'swipe-digital-fast-vincent-color-film-swipe-06-6-0m01s.mp3',
    frame: 102,
    timeSec: 1.70,
    gainDb: -13,
    description: 'Clean film swipe as 2D camera whips down to "kill your sales."',
  },
  {
    id: 'b1-bot-card-scan-text',
    file: 'ElevenLabs_Rapid_digital_text_scrolling_sound,_high_speed_data_processing,_soft_futuristic_blips,_clean_sci-fi_.mp3',
    frame: 200,
    timeSec: 3.33,
    gainDb: -17,
    description: 'Digital text stream during macro scan of Generic Bot glass card',
  },
  {
    id: 'b1-bot-key-1',
    file: 'foley/mech-key-01.mp3',
    frame: 214,
    timeSec: 3.57,
    gainDb: -18,
    description: 'Soft typing tick 1 on Generic Bot prompt',
  },
  {
    id: 'b1-bot-key-2',
    file: 'foley/mech-key-02.mp3',
    frame: 228,
    timeSec: 3.80,
    gainDb: -18,
    description: 'Soft typing tick 2 on Generic Bot prompt',
  },
  {
    id: 'b1-bot-reject-click',
    file: 'ui-selection-hard-input-brukowskij-ui-selection-hard-and-wet-input-01-1-0m00s.mp3',
    frame: 308,
    timeSec: 5.13,
    gainDb: -12,
    description: 'Tactile Reject click at F308 shattering Generic Bot glass card immediately into Beat 2',
  },
  {
    id: 'b1-whip-to-graph',
    file: 'foley/velvet-air-fast-01.mp3',
    frame: 320,
    timeSec: 5.33,
    gainDb: -21,
    lowpassHz: 4500,
    description: 'Warm -21dB low-passed air movement sweeping into Beat 2 Channel Node Graph',
  },

  // Beat 2: Core Reactor Spin-Up (F335-F515) & Progressive 3-Step Channel Connection SFX (F515 - F695)
  {
    id: 'b2-reactor-turbine-spinup',
    file: 'foley/turbine-spin-up.wav',
    frame: 335,
    timeSec: 5.58,
    gainDb: -18,
    description: 'Progressive 3.0s harmonic turbine spin-up (-24dB -> -18dB rising pitch & cutoff) beneath voiceover inside Aura Flash V5 culminating in F515 ignition launch',
  },
  {
    id: 'b2-insta-ignite',
    file: 'sci-fi-ui-wet-digital-touch-saas-ui.mp3',
    frame: 535,
    timeSec: 8.92,
    gainDb: -14,
    playbackRate: 1.0,
    description: 'Instagram beam lock into Aura Flash V5 (base 1.00x pitch)',
  },
  {
    id: 'b2-whatsapp-ignite',
    file: 'foley/channel-wa-up2.mp3',
    frame: 591,
    timeSec: 9.85,
    gainDb: -13,
    playbackRate: 1.06,
    description: 'WhatsApp beam lock into Aura Flash V5 (+2 semitones / 1.06x)',
  },
  {
    id: 'b2-messenger-ignite',
    file: 'foley/channel-ms-up4.mp3',
    frame: 627,
    timeSec: 10.45,
    gainDb: -12,
    playbackRate: 1.12,
    description: 'Messenger beam lock into Aura Flash V5 (+4 semitones / 1.12x)',
  },
  {
    id: 'b2-core-lock-deep',
    file: 'foley/ai-core-lock-deep.mp3',
    frame: 685,
    timeSec: 11.42,
    gainDb: -21,
    lowpassHz: 4500,
    description: 'Warm -21dB harmonic core lock as center-core Z-portal zoom initiates',
  },

  // Beat 3A: Bento Voice Closer Stage (F713 - F1045)
  {
    id: 'b3a-voice-stage-shimmer',
    file: 'foley/voice-stage-shimmer.mp3',
    frame: 713,
    timeSec: 11.88,
    gainDb: -21,
    lowpassHz: 4500,
    description: 'Warm -21dB crystalline glass shimmer as Bento console opens',
  },
  {
    id: 'b3a-voice-pulse-active',
    file: 'ai-pulse-ui-sound.wav',
    frame: 745,
    timeSec: 12.42,
    gainDb: -14,
    description: 'AI harmonic pulse as 36-bar 0:14 waveform animates',
  },
  {
    id: 'b3a-intent-micro-pill',
    file: 'Ultra-clean_Apple_Ta_#4-1797279870822.wav',
    frame: 840,
    timeSec: 14.00,
    gainDb: -14,
    description: 'Clean tap as Objection Resolved sub-module docks in',
  },
  {
    id: 'b3b-apple-taptic-dock',
    file: 'foley/apple-taptic-dock-deep.wav',
    frame: 1045,
    timeSec: 17.42,
    gainDb: -21,
    lowpassHz: 4500,
    description: 'Warm -21dB low-passed sub-thump on iPhone 18 Pro entry',
  },

  // Beat 3B: Live Streaming IG DM Keyboard Foley (strictly aligned to text streaming windows, zero overlap with 0:14 voice note)
  {
    id: 'b3b-m1-type-1',
    file: 'foley/mech-key-01.mp3',
    frame: 1065,
    timeSec: 17.75,
    gainDb: -17,
    description: 'Soft keystroke 1 during Message 1 streaming',
  },
  {
    id: 'b3b-m1-type-2',
    file: 'foley/mech-key-03.mp3',
    frame: 1072,
    timeSec: 17.87,
    gainDb: -18,
    description: 'Soft keystroke 2 during Message 1 streaming',
  },
  {
    id: 'b3b-m1-type-3',
    file: 'foley/mech-key-05.mp3',
    frame: 1079,
    timeSec: 17.98,
    gainDb: -17,
    description: 'Soft keystroke 3 during Message 1 streaming',
  },
  {
    id: 'b3b-buyer-doubt-pop',
    file: 'sci-fi-ui-wet-digital-touch-saas-ui.mp3',
    frame: 1094,
    timeSec: 18.23,
    gainDb: -15,
    description: 'Clean send pop terminating Message 1 streaming',
  },
  // Voice note send whoosh removed at F1118/F1120 to leave clean headroom
  {
    id: 'b3b-m2-type-1',
    file: 'foley/mech-key-02.mp3',
    frame: 1154,
    timeSec: 19.23,
    gainDb: -17,
    description: 'Soft keystroke 1 during Message 2B streaming (after 0:14 voice note)',
  },
  {
    id: 'b3b-m2-type-2',
    file: 'foley/mech-key-04.mp3',
    frame: 1162,
    timeSec: 19.37,
    gainDb: -18,
    description: 'Soft keystroke 2 during Message 2B streaming',
  },
  {
    id: 'b3b-m2-type-3',
    file: 'foley/mech-key-06.mp3',
    frame: 1170,
    timeSec: 19.50,
    gainDb: -17,
    description: 'Soft keystroke 3 during Message 2B streaming',
  },
  {
    id: 'b3b-m3-type-1',
    file: 'foley/mech-key-03.mp3',
    frame: 1225,
    timeSec: 20.42,
    gainDb: -17,
    description: 'Soft keystroke 1 during buyer confirmation streaming',
  },
  {
    id: 'b3b-m3-type-2',
    file: 'foley/mech-key-01.mp3',
    frame: 1233,
    timeSec: 20.55,
    gainDb: -18,
    description: 'Soft keystroke 2 during buyer confirmation streaming',
  },
  {
    id: 'b3b-heart-pop',
    file: 'confirmation_003.ogg',
    frame: 1244,
    timeSec: 20.73,
    gainDb: -14,
    description: 'Soft harmonic pop as ❤️ reaction lands on AI bubble',
  },
  {
    id: 'b3b-buyer-lock-in',
    file: 'Ultra-clean_Apple_Ta_#4-1797279870822.wav',
    frame: 1252,
    timeSec: 20.87,
    gainDb: -15,
    description: 'Clean send pop terminating buyer confirmation message',
  },
  {
    id: 'b3b-m4-type-1',
    file: 'foley/mech-key-02.mp3',
    frame: 1298,
    timeSec: 21.63,
    gainDb: -17,
    description: 'Soft keystroke 1 during $200 COD closing reply streaming',
  },
  {
    id: 'b3b-m4-type-2',
    file: 'foley/mech-key-05.mp3',
    frame: 1305,
    timeSec: 21.75,
    gainDb: -18,
    description: 'Soft keystroke 2 during $200 COD closing reply streaming',
  },
  {
    id: 'b3b-m4-type-3',
    file: 'foley/mech-key-06.mp3',
    frame: 1312,
    timeSec: 21.87,
    gainDb: -17,
    description: 'Soft keystroke 3 right before $200 COD bubble locks',
  },
  {
    id: 'b3b-rebound-chime-01',
    file: 'foley/rebound-chime-01.wav',
    frame: 1365,
    timeSec: 22.75,
    gainDb: -16,
    description: 'Impact 1 crystalline glass rebound chime (+0st, Soft Cyan 0.38) on Order Booked',
  },
  {
    id: 'b3b-rebound-chime-02',
    file: 'foley/rebound-chime-02.wav',
    frame: 1435,
    timeSec: 23.92,
    gainDb: -16,
    description: 'Impact 2 crystalline glass rebound chime (+3st, Electric Cyan 0.72) on Delivery Scheduled',
  },
  {
    id: 'b3b-rebound-chime-03',
    file: 'foley/rebound-chime-03.wav',
    frame: 1505,
    timeSec: 25.08,
    gainDb: -16,
    description: 'Impact 3 blazing cyan ignition rebound chime (+7st, Blazing Cyan 1.00) on $200 COD',
  },
  {
    id: 'b3b-sweep-to-lockup',
    file: 'swipe-digital-fast-vincent-color-film-swipe-06-6-0m01s.mp3',
    frame: 1595,
    timeSec: 26.58,
    gainDb: -21,
    lowpassHz: 4500,
    description: 'Warm -21dB sapphire ribbon convergence sweep into Beat 4 Brand Lockup',
  },

  // Beat 4: AutoAura Crystal Core Assembly, 360° Spin Ignition & CTA (F1615 - F1940)
  {
    id: 'b4-core-dock-ignition',
    file: 'foley/crystal-core-ignition.wav',
    frame: 1635,
    timeSec: 27.25,
    gainDb: -11,
    description: 'Tactile Core Dock + Crystal Ignition Chime as orb locks into 4 petals and spins',
  },
  {
    id: 'b4-logo-squircle-lock',
    file: 'ai-pulse-ui-sound.wav',
    frame: 1670,
    timeSec: 27.83,
    gainDb: -13,
    description: 'Radiant cyan-sapphire harmonic bloom as 360° spin snaps to a stop',
  },
  {
    id: 'b4-cta-aura-reveal',
    file: 'Ultra-clean_Apple_Ta_#4-1797279870822.wav',
    frame: 1752,
    timeSec: 29.20,
    gainDb: -14,
    description: 'Crisp Apple Taptic cue as Comment "AURA" below CTA reveals',
  },
];
