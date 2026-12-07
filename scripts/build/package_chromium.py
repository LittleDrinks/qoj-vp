#!/usr/bin/env python3
"""Build the Chromium unpacked version from the shared extension source."""

import argparse
import json
from pathlib import Path
import shutil
from tempfile import TemporaryDirectory
import zipfile


ROOT = Path(__file__).resolve().parents[2]
PUBLIC_KEY = (
    "MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEApx6lx89u/M4Bxq/WhvO9KvmAdDkWEwSqtIYyC6/JYQuan"
    "Q7KFbIIdEV4K/pxQmay8l8kXh+Y+7+1xyJxEjdC9BH8AywhrSS937hqjCZCAV56KGY5qlz/tjMcxYsbLdnCB3ipC"
    "YOY2tZVG4B0NaHKvJUo/HWEQTgwlA4ki+jyiFgSLqR0OwjysKBxNt6UoRhJKqjH/rFFGDMRTtcNGIJWKMEYrIpIIl"
    "ReZlqQKuqdfQEBfAi+sMokNJhzdfzWUct8QyqV/7yyTIj7KrH8D9kWEiERNNtG8s+ow3SA+kkP0u/dZE+y8bNJC"
    "cNNNf3wQ2anjIfEjaUduHUQWhb7Iu+1uQIDAQAB"
)


def unpacked(source, directory):
    manifest = json.loads((source / "manifest.json").read_text(encoding="utf-8"))
    manifest.pop("browser_specific_settings")
    manifest["key"] = PUBLIC_KEY
    background = ["chromium-api.js", *manifest["background"]["scripts"]]
    manifest["background"] = {"service_worker": "worker.js"}
    for script in manifest["content_scripts"]:
        script["js"].insert(0, "chromium-api.js")
    shutil.copytree(source, directory, dirs_exist_ok=True, ignore=shutil.ignore_patterns(".amo-upload-uuid"))
    (directory / "worker.js").write_text(f"importScripts(...{json.dumps(background)});\n", encoding="utf-8")
    (directory / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")


def package_chromium(source, target):
    with TemporaryDirectory() as temp:
        directory = Path(temp)
        unpacked(source, directory)
        with zipfile.ZipFile(target, "w", zipfile.ZIP_DEFLATED) as archive:
            for path in sorted(directory.rglob("*")):
                if path.is_file():
                    entry = zipfile.ZipInfo(str(path.relative_to(directory)))
                    entry.compress_type = zipfile.ZIP_DEFLATED
                    entry.external_attr = 0o100644 << 16
                    archive.writestr(entry, path.read_bytes())


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", nargs="?", type=Path, default=ROOT / "dist/qoj-vp-chromium")
    args = parser.parse_args()
    unpacked(ROOT / "src/firefox", args.directory)
    print(args.directory.resolve())


if __name__ == "__main__":
    main()
