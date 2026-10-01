from functools import lru_cache
from pathlib import Path
from urllib.parse import urlparse

import yaml
from fastapi import HTTPException

from app.paths import DEFAULT_ALLOWLIST_PATH


@lru_cache
def load_allowed_hosts(allowlist_path: str | None = None) -> frozenset[str]:
    """Load normalized hostnames from YAML allowlist."""
    path = Path(allowlist_path) if allowlist_path else DEFAULT_ALLOWLIST_PATH
    if not path.is_file():
        msg = f"Allowlist file not found: {path}"
        raise FileNotFoundError(msg)

    with path.open(encoding="utf-8") as handle:
        data = yaml.safe_load(handle)

    hosts = data.get("hosts") if isinstance(data, dict) else None
    if not hosts:
        msg = f"No hosts defined in allowlist: {path}"
        raise ValueError(msg)

    return frozenset(str(h).lower().strip() for h in hosts)


def assert_url_allowed(url: str, allowlist_path: str | None = None) -> None:
    """Raise HTTP 403 if the URL host is not on the allowlist."""
    parsed = urlparse(url)
    if parsed.scheme not in ("http", "https"):
        raise HTTPException(status_code=400, detail="URL must use http or https")

    hostname = (parsed.hostname or "").lower()
    if not hostname:
        raise HTTPException(status_code=400, detail="URL must include a host")

    allowed = load_allowed_hosts(allowlist_path)
    if hostname not in allowed:
        raise HTTPException(
            status_code=403,
            detail=f"Host is not allowlisted: {hostname}",
        )
