import json, subprocess, sys, tempfile, unittest, wave
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "scripts"))
import mixer

SR = 48000


def speechlike(seconds, seed=1):
    """Syllable-rate amplitude-modulated, band-limited noise: a stand-in for speech."""
    rng = np.random.default_rng(seed)
    t = np.arange(int(seconds * SR)) / SR
    n = rng.standard_normal(len(t))
    from scipy import signal
    sos = signal.butter(2, [150, 3500], btype="band", fs=SR, output="sos")
    n = signal.sosfilt(sos, n)
    am = 0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 3.2 * t))
    return n * am * 0.2


def write_wav(path, x):
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes())


def make_plan(tmp, scene_specs, **extra):
    """scene_specs: list of (seconds, speech_start, speech_len, actions)"""
    scenes = []
    for i, (sec, s0, sl, actions) in enumerate(scene_specs):
        x = np.zeros(int(sec * SR))
        if sl:
            sp = speechlike(sl, seed=i + 1)
            x[int(s0 * SR): int(s0 * SR) + len(sp)] = sp
        p = Path(tmp) / f"{i}.wav"
        write_wav(p, x)
        scenes.append({"seconds": sec, "audio": str(p), "actions": actions})
    return {"slug": "unit-test", "fps": 30, "sfx": "foley", "music": {"enabled": True, "mood": "calm"}, "scenes": scenes, **extra}


class LoudnessMeter(unittest.TestCase):
    def test_matches_ffmpeg_ebur128(self):
        x = speechlike(12)
        x *= 10 ** ((-20 - mixer.lufs(x)) / 20)
        with tempfile.TemporaryDirectory() as tmp:
            p = Path(tmp) / "a.wav"; write_wav(p, x)
            out = subprocess.run(["ffmpeg", "-nostdin", "-i", str(p), "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
            ref = float(out.split("Integrated loudness:")[1].split("I:")[1].split("LUFS")[0])
        self.assertAlmostEqual(mixer.lufs(x), ref, delta=0.35)


class StereoMeter(unittest.TestCase):
    def test_stereo_matches_ffmpeg_and_dual_mono_is_3db_louder(self):
        x = speechlike(12)
        st = np.stack([x, x])
        self.assertAlmostEqual(mixer.lufs(st) - mixer.lufs(x), 3.01, delta=0.05)
        with tempfile.TemporaryDirectory() as tmp:
            p = Path(tmp) / "s.wav"
            with wave.open(str(p), "wb") as w:
                w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
                w.writeframes((np.clip(st.T, -1, 1) * 32767).astype("<i2").tobytes())
            out = subprocess.run(["ffmpeg", "-nostdin", "-i", str(p), "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
            ref = float(out.split("Integrated loudness:")[1].split("I:")[1].split("LUFS")[0])
        self.assertAlmostEqual(mixer.lufs(st), ref, delta=0.35)

    def test_written_mix_measures_minus_14_with_ffmpeg(self):
        with tempfile.TemporaryDirectory() as tmp:
            plan = make_plan(tmp, [(14.0, 0.3, 12.0, [])])
            res = mixer.mix(plan)
            p = Path(tmp) / "m.wav"; mixer.write_wav(p, res["stereo"])
            out = subprocess.run(["ffmpeg", "-nostdin", "-i", str(p), "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
            ref = float(out.split("Integrated loudness:")[1].split("I:")[1].split("LUFS")[0])
        self.assertAlmostEqual(ref, -14.0, delta=1.0)


class MixBehaviour(unittest.TestCase):
    def test_levels_ducking_swell_and_sfx_timing(self):
        with tempfile.TemporaryDirectory() as tmp:
            acts = [{"start": 4.0, "seconds": 0.5, "audio": "sfx/tick.wav", "kind": "text"},
                    {"start": 9.0, "seconds": 0.5, "audio": "sfx/thud.wav", "kind": "text"}]
            # speech 0.3-6 s, a 4.7 s pause, speech 10.7-14.5 s
            plan = make_plan(tmp, [(15.0, 0.3, 5.7, acts)])
            sp2 = speechlike(3.8, seed=9)
            x = np.zeros(int(15 * SR)); x[int(0.3 * SR): int(6.0 * SR)] = speechlike(5.7); x[int(10.7 * SR): int(10.7 * SR) + len(sp2)] = sp2
            write_wav(Path(plan["scenes"][0]["audio"]), x)
            res = mixer.mix(plan, want_stems=True)
            r = res["report"]
            self.assertEqual(mixer.check_report(r), [], r)
            self.assertAlmostEqual(r["voice_lufs"], -14.0, delta=0.6)
            self.assertTrue(-27 <= r["music_vs_voice_speech_db"] <= -20, r)
            self.assertLessEqual(r["sfx_peak_dbfs"], -20)
            curve = res["curve"]  # dB at 100 Hz
            self.assertLess(curve[300], -2.0)   # ducked while speaking
            self.assertGreater(curve[800], 1.5) # swelled in the long pause
            # foley lands on the visual cue within one frame (33 ms)
            sfx = res["sfx"]
            for t in (4.0, 9.0):
                i0 = int(t * SR); win = np.abs(sfx[i0 - 2400: i0 + 4800])
                onset = np.argmax(win > 0.2 * win.max()) - 2400
                self.assertLessEqual(abs(onset / SR), 1 / 30, (t, onset))

    def test_countdown_and_musicMute_dip_without_dropping_out(self):
        with tempfile.TemporaryDirectory() as tmp:
            acts = [{"start": 3.0, "seconds": 3.0, "kind": "countdown"},
                    {"start": 8.0, "seconds": 0.5, "kind": "text", "cue": {"word": "x", "rule": "punch"}}]
            plan = make_plan(tmp, [(12.0, 0.2, 2.0, acts)])
            plan["scenes"][0]["musicMute"] = True
            res = mixer.mix(plan, want_stems=True)
            c = res["curve"]
            # Round 7: no unplanned hard silence; clamped >= MIN_BED_FLOOR_DB (-9.0 dB)
            self.assertGreaterEqual(float(c.min()), mixer.MIN_BED_FLOOR_DB - 0.1)
            self.assertLess(c[450], -4.5)  # gentle tension dip during countdown
            self.assertLess(c[int(8.5 * 100)], -3.5)  # gentle punchline dip

    def test_single_continuous_bed_ignores_per_scene_mood_flicker(self):
        with tempfile.TemporaryDirectory() as tmp:
            scenes = [(6.0, 0.2, 5.0, []) for _ in range(12)]
            plan = make_plan(tmp, scenes)
            moods = ["curious", "tense", "curious", "resolve", "calm", "tense"] * 2
            for s, m in zip(plan["scenes"], moods):
                s["mood"] = m
            res = mixer.mix(plan, want_stems=True)
            self.assertEqual(len(res["report"]["music_tracks"]), 1)
            self.assertEqual(res["report"]["music_architecture"], "continuous-single-bed")
            self.assertEqual(res["report"]["music_crossfades"], [])

    def test_explicit_planned_silence_is_honored(self):
        with tempfile.TemporaryDirectory() as tmp:
            plan = make_plan(tmp, [(12.0, 0.2, 2.0, [])])
            plan["music"]["plannedSilences"] = [{"startSec": 4.0, "endSec": 6.0, "reason": "dramatic stop"}]
            res = mixer.mix(plan, want_stems=True)
            c = res["curve"]
            self.assertLess(c[500], -25.0)
            self.assertGreater(c[100], -10.0)

    def test_silent_effects_mode_and_music_off(self):
        with tempfile.TemporaryDirectory() as tmp:
            acts = [{"start": 1.0, "seconds": 0.5, "audio": "sfx/tick.wav", "kind": "text"}]
            plan = make_plan(tmp, [(6.0, 0.2, 4.0, acts)], sfx="none")
            plan["music"] = {"enabled": False}
            r = mixer.mix(plan)["report"]
            self.assertEqual(r["sfx_events"], 0)
            self.assertIsNone(r["music_vs_voice_speech_db"])

    def test_music_varies_by_lesson_and_mood(self):
        with tempfile.TemporaryDirectory() as tmp:
            plan = make_plan(tmp, [(8.0, 0.2, 6.0, [])])
            a = mixer.mix({**plan, "slug": "lesson-a"})["report"]["music_tracks"]
            b = mixer.mix({**plan, "slug": "lesson-b", "music": {"mood": "tense", "variant": 1}})["report"]["music_tracks"]
            self.assertEqual(b, ["tense-1"])
            self.assertNotEqual(a, b)

    def test_check_report_fails_when_out_of_range(self):
        good = {"final_lufs": -14.1, "music_vs_voice_speech_db": -24.0, "sfx_peak_dbfs": -22.0, "true_peak_dbfs": -2.0, "voice_lufs": -14.0}
        self.assertEqual(mixer.check_report(good), [])
        for key, bad in [("final_lufs", -20.0), ("music_vs_voice_speech_db", -10.0), ("sfx_peak_dbfs", -6.0), ("true_peak_dbfs", -0.2), ("voice_lufs", -17.0)]:
            self.assertTrue(mixer.check_report({**good, key: bad}), key)


if __name__ == "__main__":
    unittest.main()
