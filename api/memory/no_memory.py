"""A class that does not store any data. This is the default memory provider."""
from __future__ import annotations

from typing import Any, Optional

from config.config import Config

from .base import VectorMemoryProvider


class NoMemory(VectorMemoryProvider):
    """
    A class that does not store any data. This is the default memory provider.
    """

    def __init__(self, config: Optional[Config] = None):
        """
        Initializes the NoMemory provider.

        Args:
            cfg: The config object.

        Returns: None
        """
        pass

    def add(self, data: str) -> str:
        """
        Adds a data point to the memory. No action is taken in NoMemory.

        Args:
            data: The data to add.

        Returns: An empty string.
        """
        pass

    def discard(self, item: Any):
        pass

    def clear(self):
        pass