import hashlib
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


class Phase2SecurityTests(unittest.TestCase):
    def test_strict_local_resources(self):
        html = (ROOT / "index.html").read_text(encoding="utf-8")
        self.assertIn("script-src 'self'", html)
        self.assertIn("style-src 'self'", html)
        self.assertIn("connect-src 'self'", html)
        self.assertNotIn("unsafe-inline", html)
        self.assertIn('src="vendor/d3.min.js"', html)
        self.assertNotIn("cdn.", html)
        self.assertNotIn("raw.githubusercontent.com", html)

    def test_no_html_style_or_remote_d3_api(self):
        js = (ROOT / "data_visualization.js").read_text(encoding="utf-8")
        self.assertNotIn(".html(", js)
        self.assertNotIn(".style(", js)
        self.assertNotIn("raw.githubusercontent.com", js)
        self.assertIn(".text(", js)

    def test_synthetic_data_is_documented(self):
        data = (ROOT / "data" / "illustrative_exports.csv").read_text(encoding="utf-8")
        sources = (ROOT / "DATA_SOURCES.md").read_text(encoding="utf-8")
        self.assertIn("Synthetic A", data)
        self.assertIn("synthetic", sources.lower())
        self.assertNotIn("minimum-wage", sources)

    def test_vendor_hash_matches_notice(self):
        asset = ROOT / "vendor" / "d3.min.js"
        digest = hashlib.sha256(asset.read_bytes()).hexdigest()
        notice = (ROOT / "vendor" / "THIRD_PARTY_NOTICES.md").read_text(encoding="utf-8")
        self.assertIn(digest, notice)
        self.assertIn("7.9.0", notice)
        self.assertIn("ISC", notice)


if __name__ == "__main__":
    unittest.main()
