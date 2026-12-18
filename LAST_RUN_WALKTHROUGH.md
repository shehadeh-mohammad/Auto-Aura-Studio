# AutoAura Arabic Reel (RTL) — Studio Voice Mastering (De-Reverb) & 540p Preview Render

**Status:** Completed (`0` console/page errors, `autoaura-ar-preview-540p.mp4` rendered & verified, `exports/reel-ar/voiceover-ar-mastered-only.wav` & `exports/autoaura-final.mp4` untouched).

---

## 1. Studio Voiceover Mastering (`exports/reel-ar/voiceover-ar-studio.wav`)
- **Backup Preserved:** `exports/reel-ar/voiceover-ar-mastered-only.wav` left 100% untouched.
- **Surgical Dual-Branch FFmpeg Filter Chain ([build-ar-master-audio.mjs](file:///C:/autoaura-motion-studio/scripts/build-ar-master-audio.mjs#L140-L157)):**
  - Splits `[0:a]` via `asplit=2[fem_in][male_in]`.
  - **Female Narrator Branch (`[fem_in]`, outside `15.033s–22.800s`):**
    1. `highpass=f=85` — removes low-end boom/rumble
    2. `afftdn=nf=-34:tn=1` — light noise-floor & room-tail tightening
    3. `agate=threshold=0.014:ratio=2.2:attack=8:release=95` — soft phrase-gap gate to tame boxy room decay
    4. `equalizer=f=340:t=q:w=1.4:g=-2.8` — surgical boxiness/echo cut around `340 Hz` (`-2.8 dB`, `Q 1.4`)
    5. `acompressor=threshold=-19dB:ratio=2.6:attack=8:release=95:makeup=1.5dB` — smooth broadcast vocal compression
    6. `equalizer=f=3500:t=q:w=1.2:g=1.5` — subtle clarity & air (`+1.5 dB` at `3.5 kHz`)
  - **Embedded In-Chat Voice Note (`[male_in]`, `15.033s–22.800s`):** Preserved untouched with a `20 ms` linear cross-blend at `15.033s` and `22.800s`.
  - Normalized to **`-14.1 LUFS` / `-1.0 dBTP`**.

---

## 2. Final Master Audio Mix (`exports/reel-ar/master-audio.wav`)
- Mixed `exports/reel-ar/voiceover-ar-studio.wav` with all **25 SFX cues** from [arabicSfxMap.ts](file:///C:/autoaura-motion-studio/src/reels/reel-ar/arabicSfxMap.ts) (including Whisper Protection `-6 dB` ducking at `35.60s–37.60s`).
- **Measured EBU R128 Loudness:**
  - Integrated Loudness (`I`): **`-14.1 LUFS`**
  - True Peak (`Peak`): **`-1.0 dBFS`**
  - Loudness Range (`LRA`): **`5.1 LU`**

---

## 3. Fresh 540p Preview Render (`exports/reel-ar/autoaura-ar-preview-540p.mp4`)
- Deleted previous `exports/reel-ar/autoaura-ar-preview-540p.mp4` (`exports/autoaura-final.mp4` kept untouched).
- Rendered `1,285` frames (`42.83s`) at `30 FPS` (`540×960`, `--fast` 4 workers, `veryfast`, `crf=20`) muxed with `exports/reel-ar/master-audio.wav`:
  - **Video:** `h264 (High)`, `yuv420p`, `540x960` (`9:16`), `30 fps`, `947 kb/s`
  - **Audio:** `aac (LC)`, `48000 Hz`, `stereo`, `258 kb/s`
  - **File Size:** **`6.20 MB`** (`6,502,677` bytes), Duration **`00:00:42.83`**
  - **Errors:** `0` console/page errors

---

## 4. GitHub Repository Sync (`Auto-Aura-Studio`)
- Updated scripts and walkthrough committed and pushed to `https://github.com/shehadeh-mohammad/Auto-Aura-Studio.git` (`main`).
