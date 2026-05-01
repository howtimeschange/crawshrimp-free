import json
import os
import tempfile
import unittest
from pathlib import Path

from core import adapter_loader, knowledge_service


def _write_adapter_with_notes(root: Path) -> Path:
    adapter_dir = root / "demo"
    notes_dir = adapter_dir / "notes"
    notes_dir.mkdir(parents=True, exist_ok=True)
    (adapter_dir / "manifest.yaml").write_text(
        "\n".join([
            "id: demo",
            "name: Demo",
            "version: 1.0.0",
            "entry_url: https://example.com/app",
            "tasks:",
            "  - id: page_snapshot",
            "    name: Page Snapshot",
            "    script: page-snapshot.js",
            "    trigger:",
            "      type: manual",
        ]),
        encoding="utf-8",
    )
    (adapter_dir / "page-snapshot.js").write_text(";(async () => ({ success: true, data: [], meta: { has_more: false } }))()", encoding="utf-8")
    (notes_dir / "page-snapshot-dom-findings-2026-04-13.md").write_text(
        "\n".join([
            "# Page Snapshot DOM Findings",
            "",
            "## Stable selectors",
            "",
            "- table tbody tr",
            "- [role=\"listitem\"]",
            "",
            "## Interaction notes",
            "",
            "- 采集前先等待表格稳定",
            "- 页面 URL: https://example.com/app/list",
        ]),
        encoding="utf-8",
    )
    return adapter_dir


def _write_probe_bundle(base: Path) -> None:
    bundle_dir = base / "probes" / "demo" / "page_snapshot" / "2026-04-21T10-00-00Z-current"
    bundle_dir.mkdir(parents=True, exist_ok=True)
    (bundle_dir / "manifest.json").write_text(json.dumps({
        "probe_id": "2026-04-21T10-00-00Z-current",
        "adapter_id": "demo",
        "task_id": "page_snapshot",
        "goal": "识别列表结构与可读文本",
        "target_url": "https://example.com/app/list",
        "final_url": "https://example.com/app/list?page=1",
    }, ensure_ascii=False, indent=2), encoding="utf-8")
    (bundle_dir / "strategy.json").write_text(json.dumps({
        "page_strategy": "mixed",
        "auth_strategy": "cookie",
    }, ensure_ascii=False, indent=2), encoding="utf-8")
    (bundle_dir / "recommendations.json").write_text(json.dumps({
        "phase_candidates": ["read_list", "next_page"],
        "runtime_actions": ["capture_click_requests"],
    }, ensure_ascii=False, indent=2), encoding="utf-8")
    (bundle_dir / "endpoints.json").write_text(json.dumps([
        {
            "pattern": "https://example.com/api/items?page=1",
            "method": "GET",
            "item_path": "data.items",
            "runtime_action": "capture_click_requests",
            "auth_indicators": ["cookie"],
            "sample_fields": ["title", "url", "seller"],
        }
    ], ensure_ascii=False, indent=2), encoding="utf-8")
    (bundle_dir / "report.md").write_text("# Probe Report\n\ncontent", encoding="utf-8")


class KnowledgeServiceTests(unittest.TestCase):
    def setUp(self):
        self.tmpdir = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmpdir.cleanup)
        self.env = {"CRAWSHRIMP_DATA": self.tmpdir.name}
        adapter_loader._adapters.clear()
        adapter_loader._adapter_dirs.clear()
        adapter_loader._enabled.clear()
        adapter_loader._install_meta.clear()

    def tearDown(self):
        adapter_loader._adapters.clear()
        adapter_loader._adapter_dirs.clear()
        adapter_loader._enabled.clear()
        adapter_loader._install_meta.clear()

    def test_rebuild_knowledge_index_materializes_notes_and_probe_cards(self):
        with unittest.mock.patch.dict(os.environ, self.env, clear=False):
            adapter_dir = _write_adapter_with_notes(Path(self.tmpdir.name) / "src")
            adapter_loader.install_from_dir(str(adapter_dir), install_mode="copy")
            _write_probe_bundle(Path(self.tmpdir.name))

            result = knowledge_service.rebuild_knowledge_index()

            self.assertTrue(result["ok"])
            cards = json.loads((Path(self.tmpdir.name) / "knowledge" / "cards.json").read_text(encoding="utf-8"))
            titles = [card["title"] for card in cards]
            self.assertTrue(any("Stable selectors" in title for title in titles))
            self.assertTrue(any("Probe 2026-04-21T10-00-00Z-current" in title for title in titles))
            skill_path = Path(self.tmpdir.name) / "knowledge" / "skills" / "demo" / "page_snapshot.md"
            self.assertTrue(skill_path.exists())

    def test_search_knowledge_filters_by_task_and_url(self):
        with unittest.mock.patch.dict(os.environ, self.env, clear=False):
            adapter_dir = _write_adapter_with_notes(Path(self.tmpdir.name) / "src")
            adapter_loader.install_from_dir(str(adapter_dir), install_mode="copy")
            _write_probe_bundle(Path(self.tmpdir.name))
            knowledge_service.rebuild_knowledge_index()

            result = knowledge_service.search_knowledge(
                "list items",
                adapter_id="demo",
                task_id="page_snapshot",
                url="https://example.com/app/list?page=1",
                limit=5,
            )

            self.assertTrue(result["ok"])
            self.assertGreaterEqual(result["total"], 1)
            self.assertEqual(result["cards"][0]["adapter_id"], "demo")
            self.assertEqual(result["cards"][0]["task_id"], "page_snapshot")


if __name__ == "__main__":
    unittest.main()
