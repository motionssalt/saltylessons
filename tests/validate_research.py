import json
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

class ResearchPackageTests(unittest.TestCase):
    def test_required_files_exist(self):
        for rel in [
            'BUILD_STATE.json', 'docs/BUILD_PROMPT.md', 'docs/FINDINGS.md',
            'research/videos.md', 'research/REPORT.md', 'research/PLAYBOOK.md',
            'research/SALTYLESSONS_RESEARCH.md']:
            self.assertTrue((ROOT / rel).is_file(), rel)

    def test_video_sample_has_21_urls_and_evidence(self):
        text = (ROOT / 'research/videos.md').read_text()
        urls = re.findall(r'https://www\.youtube\.com/watch\?v=[A-Za-z0-9_-]+', text)
        self.assertEqual(len(urls), 21)
        self.assertGreaterEqual(len(re.findall(r'Evidence: \*\*(?:watched|inferred|transcript only)\*\*', text)), 21)
        self.assertIn('403 permission failure', text)

    def test_reports_have_required_sections(self):
        report = (ROOT / 'research/REPORT.md').read_text()
        self.assertIn('## Top 10 lessons', report)
        self.assertIn('## Long-form regular uploads', report)
        self.assertIn('## Shorts', report)
        playbook = (ROOT / 'research/PLAYBOOK.md').read_text()
        self.assertIn('Long lesson template', playbook)
        self.assertIn('Vertical teaser template', playbook)

    def test_state_is_complete_and_queue_is_done(self):
        state = json.loads((ROOT / 'BUILD_STATE.json').read_text())['research']
        self.assertEqual(state['status'], 'complete')
        self.assertTrue(all(item['status'] == 'complete' for item in state['queue']))
        self.assertTrue(state['known_issues'])
        self.assertTrue(state['decisions'])

if __name__ == '__main__':
    unittest.main(verbosity=2)
