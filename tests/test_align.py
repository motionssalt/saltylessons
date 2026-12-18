import sys, unittest
sys.path.insert(0, "scripts")
import align

class AlignTests(unittest.TestCase):
    def test_exact_match_keeps_asr_times(self):
        words = align.script_words("Negative two times negative three.")
        asr = [("Negative", 0.1, 0.5), ("two", 0.55, 0.8), ("times", 0.85, 1.2), ("negative", 1.3, 1.8), ("three.", 1.9, 2.3)]
        m = align.map_asr_to_script(words, asr, 2.5)
        self.assertEqual([w["w"] for w in m], ["negative", "two", "times", "negative", "three"])
        self.assertEqual(m[3]["start"], 1.3); self.assertTrue(all(w["matched"] for w in m))

    def test_numeral_mismatch_is_interpolated_between_neighbours(self):
        words = align.script_words("Multiply two by three now")
        asr = [("Multiply", 0.0, 0.5), ("2", 0.6, 0.8), ("by", 0.9, 1.0), ("3", 1.1, 1.4), ("now", 1.5, 1.9)]
        m = align.map_asr_to_script(words, asr, 2.0)
        self.assertFalse(m[1]["matched"]); self.assertTrue(0.5 <= m[1]["start"] < m[1]["end"] <= 0.9 + 1e-6)
        self.assertEqual(m[4]["start"], 1.5)

    def test_missing_tail_word_uses_duration(self):
        m = align.map_asr_to_script(align.script_words("one two three"), [("one", 0.0, 0.3), ("two", 0.4, 0.7)], 1.5)
        self.assertFalse(m[2]["matched"]); self.assertGreaterEqual(m[2]["start"], 0.7); self.assertLessEqual(m[2]["end"], 1.5)

    def test_apostrophes_and_case(self):
        self.assertEqual(align.script_words("You\u2019re late, it's YOUR bus!"), ["you're", "late", "it's", "your", "bus"])
        m = align.map_asr_to_script(["you're"], [("You're", 0.2, 0.6)], 1.0)
        self.assertTrue(m[0]["matched"])

    def test_estimate_is_monotonic_and_flagged_unmatched(self):
        e = align.estimate(align.script_words("a bb ccc"), 3.0)
        self.assertTrue(all(x["end"] <= y["start"] + 1e-9 for x, y in zip(e, e[1:])))
        self.assertFalse(any(w["matched"] for w in e)); self.assertAlmostEqual(e[-1]["end"], 3.0, places=2)

if __name__ == "__main__":
    unittest.main()
