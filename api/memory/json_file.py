from __future__ import annotations

from pathlib import Path
from typing import Iterator, Sequence, Any
import orjson

from config import Config
#from logs import logger
from .memory_item import MemoryItem, MemoryItemRelevance
from .base import VectorMemoryProvider
import os
import numpy as np

class JSONFileMemory(VectorMemoryProvider):
    """Memory backend that stores memories in a JSON file"""

    SAVE_OPTIONS = orjson.OPT_SERIALIZE_NUMPY | orjson.OPT_SERIALIZE_DATACLASS

    file_path: Paths
    memories: list[Any]

    def __init__(self, cfg: Config, file_path) -> None:
        """Initialize a class instance

        Args:
            cfg: Config object

        Returns:
            None
        """
        #try:
        #    workspace_path = Path(cfg.workspace_path)
        #except TypeError:
        #    workspace_path = os.path.join(os.path.abspath(os.path.dirname(__file__)), "save-memory")
        #self.file_path = workspace_path / f"{cfg.memory_index}.json"
        #self.file_path.touch()
        #logger.debug(f"Initialized {__name__} with index path {self.file_path}")
        #self.file_path = os.path.join(os.path.abspath(os.path.dirname(__file__)), f"{filename}.json")
        self.file_path = file_path
        self.memories = []
        try:
            self.load_index()
            print(f"Loaded {len(self.memories)} MemoryItems from file")
        except Exception as e:
            print(f"Could not load MemoryItems from file: {e}")
            self.save_index()

    def __iter__(self) -> Iterator[MemoryItem]:
        return iter(self.memories)

    def __contains__(self, x: MemoryItem) -> bool:
        return x in self.memories

    def __len__(self) -> int:
        return len(self.memories)

    def add(self, item: MemoryItem):
        self.memories.append(item)
        self.save_index()
        return len(self.memories)
    
    def get_topscore(self, query: str, k: int) -> Sequence[MemoryItemRelevance]:
        """
        Returns the top-k most relevant memories for the given query

        Args:
            query: the query to compare stored memories to
            k: the number of relevant memories to fetch

        Returns:
            list[MemoryItemRelevance] containing the top [k] relevant memories
        """
        if len(self) < 1:
            return []

        #relevant score
        relevances = self.score_memories_for_relevance(query)
        # time score
        #time = self.score_memories_by_time()
        # importance score

        # take last k items and reverse
        top_k_indices = np.argsort([r.score for r in relevances])[-k:][::-1]

        return [relevances[i] for i in top_k_indices]

    def discard(self, item: MemoryItem):
        try:
            self.remove(item)
        except:
            pass

    def clear(self):
        """Clears the data in memory."""
        self.memories.clear()
        self.save_index()

    def load_index(self):
        """Loads all memories from the index file"""
        #if not self.file_path.is_file():
        if not os.path.isfile(self.file_path):
            print(f"Index file '{self.file_path}' does not exist")
            return
        #with self.file_path.open("r") as f:
        with open(self.file_path, "r") as f:
            print(f"Loading memories from index file '{self.file_path}'")
            json_index = orjson.loads(f.read())
            for memory_item_dict in json_index:
                self.memories.append(MemoryItem(**memory_item_dict))

    def save_index(self):
        with open(self.file_path, "wb") as f:
            return f.write(orjson.dumps(self.memories, option=self.SAVE_OPTIONS))