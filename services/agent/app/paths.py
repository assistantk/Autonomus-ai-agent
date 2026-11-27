from pathlib import Path

# Repository root (Autonomous_Web_Agent/)
REPO_ROOT = Path(__file__).resolve().parents[3]


def _resolve_default_allowlist() -> Path:
    candidates = [
        REPO_ROOT / "config" / "allowed_hosts.yaml",
        Path(__file__).resolve().parents[1] / "config" / "allowed_hosts.yaml",
        Path.cwd() / "config" / "allowed_hosts.yaml",
        Path.cwd() / "allowed_hosts.yaml",
    ]
    for p in candidates:
        if p.is_file():
            return p
    return candidates[0]


DEFAULT_ALLOWLIST_PATH = _resolve_default_allowlist()
