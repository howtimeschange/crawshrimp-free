import unittest

from core import api_server


class DummyRunner:
    pass


class ExportFilenameContextTests(unittest.IsolatedAsyncioTestCase):
    async def test_free_edition_uses_generic_filename_context(self):
        ctx = await api_server._build_export_filename_context(
            "temu",
            "page_snapshot",
            {"keyword": "demo"},
            DummyRunner(),
        )

        self.assertEqual(ctx, {})


if __name__ == "__main__":
    unittest.main()
