from html.parser import HTMLParser
from pathlib import Path
import unittest


class PageSecurityParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.scripts = []
        self.csp = ""

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        if tag == "script":
            self.scripts.append(attributes)
        if (
            tag == "meta"
            and attributes.get("http-equiv", "").lower() == "content-security-policy"
        ):
            self.csp = attributes.get("content", "")


class StaticSecurityTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.parser = PageSecurityParser()
        cls.parser.feed((Path(__file__).parents[1] / "index.html").read_text())

    def test_d3_is_versioned_and_integrity_checked(self):
        scripts = [
            script for script in self.parser.scripts
            if script.get("src", "").startswith("https://")
        ]
        self.assertEqual(len(scripts), 1)
        self.assertEqual(
            scripts[0]["src"],
            "https://cdn.jsdelivr.net/npm/d3@7.9.0/dist/d3.min.js",
        )
        self.assertEqual(
            scripts[0].get("integrity"),
            "sha384-CjloA8y00+1SDAUkjs099PVfnY2KmDC2BZnws9kh8D/lX1s46w6EPhpXdqMfjK6i",
        )
        self.assertEqual(scripts[0].get("crossorigin"), "anonymous")

    def test_csp_allows_required_assets_without_inline_scripts(self):
        directives = {
            directive.split()[0]: directive.split()[1:]
            for directive in self.parser.csp.split(";")
            if directive.strip()
        }
        self.assertEqual(directives["default-src"], ["'self'"])
        self.assertEqual(directives["script-src"], ["'self'", "https://cdn.jsdelivr.net"])
        self.assertEqual(directives["style-src"], ["'self'"])
        self.assertIn("https://raw.githubusercontent.com", directives["connect-src"])
        self.assertEqual(directives["object-src"], ["'none'"])
        self.assertFalse(any(not script.get("src") for script in self.parser.scripts))


if __name__ == "__main__":
    unittest.main()
