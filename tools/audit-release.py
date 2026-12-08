"""Audit the release checkout and ZIP attachments locally. Python standard library only."""
from __future__ import annotations

import base64
import hashlib
import re
import struct
import subprocess
import sys
import xml.etree.ElementTree as ET
import zipfile
from pathlib import Path, PurePosixPath

ROOT = Path(__file__).resolve().parent.parent
ALLOWED_EXTENSIONS = {".css", ".cjs", ".cmd", ".js", ".json", ".md", ".mjs", ".png", ".ps1", ".py", ".svg", ".txt", ".html"}
SPECIAL_NAMES = {"LICENSE", ".gitattributes", ".gitignore"}
PROHIBITED_NODES = {"image", "script", "foreignObject", "feImage", "iframe", "audio", "video"}
URL_REF = re.compile(r"url\(\s*['\"]?(.*?)['\"]?\s*\)", re.I)
DATA_SVG = re.compile(rb"data:image/svg\+xml;base64,([a-zA-Z0-9+/=]+)")
TEXT_MARKERS = {
    "absolute user or workspace path": rb"(?i)(?:[a-z]:[\\/]+(?:users|documents and settings|ps|ai_workbench)[\\/]|/(?:home|users)/[a-z0-9_.-]+/)",
    "key material": rb"-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY-----",
    "provider token": rb"\b(?:sk-(?:proj-|live-|ant-)?[\w-]{20,}|gh[pousr]_[\w]{25,}|github_pat_[\w]{30,}|xox[bpars]-[\w-]{20,}|AKIA[0-9A-Z]{16})\b",
    "credentials in URI": rb"(?i)https?://[^\s/:@]+:[^\s/@]+@",
    "literal bearer token": rb"(?i)authorization\s*[:=]\s*['\"]?bearer\s+[a-z0-9._-]{18,}",
    "remote proxy value": rb"(?i)(?:https?_proxy|all_proxy)\s*[:=]\s*['\"]?(?:https?|socks[45]?)://",
}


def die(where, reason):
    raise ValueError(f"{where}: {reason}")


def svg(where, data):
    root = ET.fromstring(data)
    if root.tag.split("}")[-1] != "svg":
        die(where, "missing SVG root")
    for el in root.iter():
        if el.tag.split("}")[-1] in PROHIBITED_NODES:
            die(where, "active or embedded image element")
        for key, value in el.attrib.items():
            field = key.split("}")[-1].lower()
            if field.startswith("on") or (field == "href" and not value.startswith("#")):
                die(where, "active or nonlocal attribute")
            for ref in URL_REF.findall(value):
                if not ref.startswith("#"):
                    die(where, "nonlocal paint or filter reference")


def png(where, data):
    if not data.startswith(b"\x89PNG\r\n\x1a\n"):
        die(where, "invalid PNG")
    pos = 8
    while pos + 12 <= len(data):
        size = struct.unpack_from(">I", data, pos)[0]
        kind = data[pos + 4:pos + 8]
        if kind not in {b"IHDR", b"IDAT", b"IEND"}:
            die(where, "unexpected PNG metadata/chunk")
        pos += size + 12
        if kind == b"IEND":
            if pos != len(data):
                die(where, "unparsed bytes after IEND")
            return
    die(where, "missing or truncated IEND")


def inspect(where, data):
    path = PurePosixPath(where.replace("\\", "/"))
    if (path.is_absolute() or ".." in path.parts or ":" in path.parts[0]
            or any(p.lower() in {"backups", "references", ".git", ".env", "node_modules"} for p in path.parts)):
        die(where, "unexpected file scope")
    if path.name not in SPECIAL_NAMES and path.suffix.lower() not in ALLOWED_EXTENSIONS:
        die(where, "unexpected file type; review explicitly")
    if path.suffix == ".png":
        png(where, data)
        return
    if path.suffix == ".svg":
        svg(where, data)
    for label, pattern in TEXT_MARKERS.items():
        if re.search(pattern, data):
            die(where, label)
    for art in DATA_SVG.findall(data):
        svg(where, base64.b64decode(art, validate=True))


def links(name, data):
    base = ROOT / Path(name).parent
    # Relative documentation and image links only; headings and web links are external to this test.
    for url in re.findall(r"!?\[[^\]\n]*\]\(([^)\n]+)\)", data.decode("utf-8-sig")):
        if "://" in url or url.startswith(("#", "mailto:")):
            continue
        target = (base / url.split("#")[0]).resolve()
        if not target.is_relative_to(ROOT) or not target.exists():
            die(name, "broken or out-of-tree documentation link: " + url)


def main():
    listed = subprocess.check_output(["git", "ls-files", "-co", "--exclude-standard", "-z"], cwd=ROOT)
    names = sorted(set(p.decode("utf-8") for p in listed.split(b"\0") if p))
    for name in names:
        source = ROOT / name
        if source.is_symlink() or not source.is_file():
            die(name, "expected regular file")
        payload = source.read_bytes()
        inspect(name, payload)
        if name.endswith(".md"):
            links(name, payload)
    archives = sorted((ROOT / "release-assets").glob("*.zip"))
    if len(archives) != 2:
        die("release-assets", "expected exactly two Windows packages")
    for archive in archives:
        with zipfile.ZipFile(archive) as z:
            if z.testzip() is not None:
                die(archive.name, "ZIP checksum failure")
            paths = set()
            for item in z.infolist():
                canonical = item.filename.replace("\\", "/").casefold()
                if canonical in paths:
                    die(archive.name, "duplicate entry")
                paths.add(canonical)
                if item.is_dir():
                    continue
                inspect(item.filename, z.read(item))
            theme = {"Sakura-Night-1.1.0-Windows.zip": "sakura-night",
                     "Obsidian-Court-1.0.0-Windows.zip": "obsidian-court"}[archive.name]
            for filename in ("package.json", "gui-experimental.cjs"):
                if z.read("payload/" + filename) != (ROOT / "themes" / theme / filename).read_bytes():
                    die(archive.name, "payload differs from reviewed theme " + filename)
            must_include = {"install.cmd", "uninstall.cmd", "license", "artwork-license.md",
                            "third-party-notices.md", "licenses/opencode-mit.txt",
                            "licenses/cc-by-4.0.txt", "docs/install.md"}
            if not must_include.issubset(paths):
                die(archive.name, "missing installer, guide or notice")
        print(archive.name, hashlib.sha256(archive.read_bytes()).hexdigest())
    checksum_file = ROOT / "release-assets" / "SHA256SUMS.txt"
    expected = {hashlib.sha256(p.read_bytes()).hexdigest() + "  " + p.name for p in archives}
    if set(checksum_file.read_text(encoding="utf-8-sig").splitlines()) != expected:
        die(checksum_file.name, "release attachments do not match checksum list")
    print(f"Passed: {len(names)} checkout files, {len(archives)} archives. Inspect the rendered screenshot pixels separately.")


if __name__ == "__main__":
    try:
        main()
    except (ValueError, OSError, ET.ParseError, zipfile.BadZipFile) as exc:
        print(exc, file=sys.stderr)
        sys.exit(1)
