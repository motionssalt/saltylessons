# Fish Audio TTS Integration Notes (G2b)

Verified against `https://docs.fish.audio` and live API probes on **2026-12-18**.

## Endpoint & Model
- **Endpoint:** `POST https://api.fish.audio/v1/tts`
- **Headers:**
  - `Authorization: Bearer $FISH_AUDIO_API_KEY`
  - `Content-Type: application/json`
  - `model: s3-pro-free` (free tier; **never** use paid `s3-pro` or `drama-3`)
- **Rate / Concurrency Limits:**
  - Pay-as-you-go / free tier concurrency limit: `ratelimit-limit-concurrency: 5` (headers `ratelimit-limit-concurrency` and `ratelimit-current-concurrency` returned on responses).
  - Exceeding concurrency returns HTTP `429` with header `x-fish-error-code: concurrency_exceeded` (no `Retry-After` header; use exponential backoff + jitter).
  - Auth/validation errors observed: `401 {"status": 401, "message": "Invalid Token"}`, `400 {"message": "Reference not found", "status": 400}`, `400 {"message": "Invalid sample rate 48000 for format audio/wav. Supported sample rates: 8000, 16000, 24000, 32000, 44100", "status": 400}`.
- **Note on `/v1/asr`:** Paid balance required (`402 Payment Required`), so forced word alignment continues to use free local `faster-whisper` on CI.

## Format, Quality & Streaming WAV Header Quirk
- **Best lossless quality offered:** `"format": "wav"`, `"sample_rate": 44100` (16-bit mono PCM). `48000` is rejected for WAV (44.1 kHz is the maximum for WAV; MP3 supports up to 192 kbps @ 44.1 kHz; Opus supports 48 kHz @ 64 kbps).
- **Important streaming RIFF quirk:** `POST /v1/tts` streams WAV bytes with chunk size `0xFFFFFFFF` in the RIFF/data headers. Python `wave.open()` on raw bytes reports `48695.77s`! Our pipeline locates the `data` chunk bytes directly, trims silence, writes an exact RIFF header, and converts **once** via `ffmpeg` (`highpass=f=80,loudnorm=I=-14:TP=-1.5:LRA=9`, `48000 Hz`, mono).

## Latency & Text Length Probes (`s3-pro-free`)
- Short sentence (~56 chars, ~3.4 s audio): `0.80s – 1.19s` latency.
- ~127 chars (~8.3 s audio): `2.04s` latency.
- ~1,231 chars (~75.9 s audio): `17.28s` latency.
- ~2,775 chars (~156.7 s audio): `34.22s` latency.
- Service handles long text internally, and we split long beats cleanly at sentence boundaries (`<= 500` chars per chunk) for per-chunk retries, timeouts, and hash caching.

## Control Tags & Pacing
- **`s3-pro-free` tag syntax:** Square brackets (`[curious]`, `[calm]`, `[confident]`, `[excited]`, `[satisfied]`, `[empathetic]`, `[break]`, `[long-break]`) and scoped tags (`<slow>...</slow>`, `<soft>...</soft>`, `<emphasis>...</emphasis>`).
- **Pause verification:** On the same 2-sentence test line, plain gap was `0.42s`; `[break]` produced `0.79s` silence; `[long-break]` produced `1.39s` silence; `[calm]` at the start produced zero spoken tag artifacts.
- **Speed (`prosody.speed`):** Default `1.0` speaks briskly (~219 WPM on continuous prose). Setting `prosody.speed` to `0.86 – 0.90` plus `[calm]` / `[break]` brings natural teaching pace into **126 – 145 WPM**.

## Voice Audition (`fish-voice-audition-v1` pre-release)
Tested 7 English voices on the same 44-word maths teaching passage (question + pause + key step):

| Alias | Reference ID | Speed | Duration | Total WPM | Notes |
| --- | --- | --- | --- | --- | --- |
| **adrian** *(default)* | `bf322df2096a46f18c579d0baa36f41d` | `0.90` | `20.60s` | `128` | Warm, deep, steady measured teaching baritone |
| **sarah** *(2nd option)* | `933563129e564b19a115bedd57b7406a` | `0.86` | `19.77s` | `134` | Warm, engaged, sincere conversational tone |
| **ethan** | `536d3a5e000945adb7038665781a4aca` | `0.86` | `18.26s` | `145` | Curious, clear, slightly brisk explainer |
| **hannah** | `9a9cf47702da476aa4629e2506d4a857` | `0.86` | `18.91s` | `140` | Confident, clear classroom delivery |
| **laura** | `e3cd384158934cc9a01029cd7d278634` | `0.86` | `18.91s` | `140` | Warm educational narrator |
| **jordan** | `79d0bd3e4e5444b18f7b6d89b5927bf1` | `0.88` | `20.06s` | `132` | Measured, authoritative |
| **selene** | `b347db033a6549378b48d00acb0d06cd` | `0.90` | `21.01s` | `126` | Calm, gentle, unhurried |
