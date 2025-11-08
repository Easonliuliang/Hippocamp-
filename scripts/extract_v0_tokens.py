#!/usr/bin/env python3
"""
Utility to extract v0.app design tokens from an exported HTML/CSS payload.

Usage:
    python scripts/extract_v0_tokens.py path/to/chunk.css > v0_tokens.json

The script looks for the block that defines variables such as `--v0-background-100`
and emits a JSON object keyed by the variable name without the leading dashes.
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path
from typing import Dict

TOKEN_PATTERN = re.compile(r"--v0-[^:]+:[^;]+;")


def extract_tokens(text: str) -> Dict[str, str]:
  matches = TOKEN_PATTERN.findall(text)
  result: Dict[str, str] = {}
  for match in matches:
    name, value = match.split(":", 1)
    name = name.strip().lstrip("-")
    value = value.rstrip(";").strip()
    result[name] = value
  if not result:
    raise RuntimeError("No `--v0-*` tokens found in the input payload.")
  return result


def main() -> None:
  if len(sys.argv) != 2:
    print("Usage: python scripts/extract_v0_tokens.py <exported-css-or-html>", file=sys.stderr)
    sys.exit(1)

  source_path = Path(sys.argv[1])
  if not source_path.is_file():
    raise FileNotFoundError(f"Cannot locate file: {source_path}")

  text = source_path.read_text(encoding="utf-8", errors="ignore")
  tokens = extract_tokens(text)
  json.dump(tokens, sys.stdout, indent=2)
  sys.stdout.write("\n")


if __name__ == "__main__":
  main()
