import unittest

from core.api_server import _apply_final_export_guards


class ExportGuardTests(unittest.TestCase):
    def test_free_edition_export_guard_preserves_rows(self):
        rows = [
            {"Text": "first", "URL": "https://example.com/a"},
            {"Text": "first", "URL": "https://example.com/a"},
        ]

        result = _apply_final_export_guards("temu", "page_snapshot", rows)

        self.assertEqual(result, rows)

    def test_export_guard_normalizes_none_to_empty_list(self):
        self.assertEqual(_apply_final_export_guards("temu", "page_snapshot", None), [])


if __name__ == "__main__":
    unittest.main()
