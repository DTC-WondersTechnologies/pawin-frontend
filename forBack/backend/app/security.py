"""Shared security helpers: rate limiting and log sanitisation."""
import time
import threading
from collections import defaultdict, deque
from typing import Optional


class SlidingWindowRateLimiter:
    """Simple in-process sliding-window rate limiter.

    Suitable for a single-worker deployment. For multi-worker/production at
    scale, back this with Redis or a shared store.
    """

    def __init__(self, max_attempts: int, window_seconds: int):
        self.max_attempts = max_attempts
        self.window = window_seconds
        self._hits: dict[str, deque] = defaultdict(deque)
        self._lock = threading.Lock()

    def check(self, key: str) -> Optional[int]:
        """Record a hit for `key`.

        Returns the number of seconds to wait if the caller is rate limited,
        or None when the request is allowed.
        """
        now = time.monotonic()
        with self._lock:
            q = self._hits[key]
            cutoff = now - self.window
            while q and q[0] < cutoff:
                q.popleft()
            if len(q) >= self.max_attempts:
                retry_after = int(self.window - (now - q[0])) + 1
                return max(retry_after, 1)
            q.append(now)
            return None

    def reset(self, key: str) -> None:
        with self._lock:
            self._hits.pop(key, None)


def sanitize_log_value(value, max_len: int = 255) -> str:
    """Strip CR/LF and control characters to prevent log injection."""
    if value is None:
        return ""
    cleaned = "".join(ch for ch in str(value) if ch not in "\r\n")
    cleaned = "".join(ch if ch.isprintable() else " " for ch in cleaned)
    return cleaned.strip()[:max_len]
