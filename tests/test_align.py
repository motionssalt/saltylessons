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


    def test_expand_algebra_terms(self):
        asr = [("3x", 0.0, 0.4), ("2x²", 0.4, 0.9), ("x²", 0.9, 1.3), ("GCF", 1.3, 1.8), ("AC", 1.8, 2.2), ("xy", 2.2, 2.6), ("-3y", 2.6, 3.0)]
        words = [w for w, _, _ in align.expand_asr(asr)]
        self.assertEqual(words, ["three", "x", "two", "x", "squared", "x", "squared", "g", "c", "f", "a", "c", "x", "y", "minus", "three", "y"])

if __name__ == "__main__":
    unittest.main()


class TestNumeralExpansion(unittest.TestCase):
    def test_expand_digits_and_signs(self):
        import align
        out = align.expand_asr([("-3", 0.0, 1.0), ("times", 1.0, 1.5), ("30", 1.5, 2.5), ("11.", 2.5, 3.0), ("+6", 3.0, 4.0)])
        self.assertEqual([w for w, _, _ in out], ["minus", "three", "times", "thirty", "eleven", "plus", "six"])
        self.assertAlmostEqual(out[0][2], 0.5)

    def test_numeral_beat_now_matches(self):
        import align
        words = align.script_words("Minus three times minus two is plus six.")
        asr = align.expand_asr([("Minus", 0, .4), ("3", .4, .8), ("times", .8, 1.1), ("-2", 1.1, 1.8), ("is", 1.8, 2.0), ("+6.", 2.0, 2.8)])
        self.assertEqual(align.match_ratio(align.map_asr_to_script(words, asr, 3.0)), 1.0)

    def test_currency_percent_hyphens(self):
        import align
        words = align.script_words("First slice eighty dollars right in half to forty dollars for fifty percent on subject-verb agreement at one dollar eighty.")
        asr = align.expand_asr([
            ("First", 0.0, 0.3), ("slice", 0.3, 0.6), ("$80", 0.6, 1.2), ("right", 1.2, 1.5),
            ("in", 1.5, 1.6), ("half", 1.6, 1.9), ("to", 1.9, 2.0), ("$40", 2.0, 2.6),
            ("for", 2.6, 2.8), ("50%", 2.8, 3.4), ("on", 3.4, 3.5), ("subject-verb", 3.5, 4.1),
            ("agreement", 4.1, 4.6), ("at", 4.6, 4.7), ("$1.80.", 4.7, 5.4),
        ])
        self.assertEqual(align.match_ratio(align.map_asr_to_script(words, asr, 5.5)), 1.0)


class TestSplitDecimals(unittest.TestCase):
    def test_whisper_split_decimal_keeps_point(self):
        import align
        asr = [(" like", 0, 1), (" 0", 1, 1.4), (".5,", 1.4, 1.8), (" 1", 1.8, 2.1), (".25,", 2.1, 2.6)]
        words = [w for w, _, _ in align.expand_asr(asr)]
        self.assertEqual(words, [" like", "zero", "point", "five", "one", "point", "two", "five"])


class TestOrdinaryWordsNotSplit(unittest.TestCase):
    def test_by_is_not_split_into_letters(self):
        import align
        words = [w for w, _, _ in align.expand_asr([(" 12", 0, .5), (" divided", .5, 1), (" by", 1, 1.2), (" 3.", 1.2, 1.6)])]
        self.assertEqual(words, ["twelve", " divided", " by", "three"])


class TestSpelledAcronyms(unittest.TestCase):
    def test_hcf_lcm_expand_to_letters(self):
        import align
        words = [w for w, _, _ in align.expand_asr([(" the", 0, .2), (" HCF.", .2, .8), (" LCM", .8, 1.4)])]
        self.assertEqual(words, [" the", "h", "c", "f", "l", "c", "m"])


class TestUnitAbbreviations(unittest.TestCase):
    def test_metric_units_expand_to_spoken_words(self):
        import align
        words = align.script_words("Length counts edges in centimeters. Area counts flat squares in square centimeters.")
        asr = align.expand_asr([
            (" Length", 0.0, 0.4), (" counts", 0.4, 0.7), (" edges", 0.7, 1.0),
            (" in", 1.0, 1.1), (" cm.", 1.1, 1.5), (" Area", 1.6, 1.9),
            (" counts", 1.9, 2.2), (" flat", 2.2, 2.5), (" squares", 2.5, 2.9),
            (" in", 2.9, 3.0), (" cm2.", 3.0, 3.6),
        ])
        self.assertEqual(align.match_ratio(align.map_asr_to_script(words, asr, 3.8)), 1.0)
