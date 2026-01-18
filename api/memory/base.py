import abc
import functools
from typing import MutableSet, Sequence, Any

import numpy as np

from config.config import Config
#from logs import logger
from singleton import AbstractSingleton

from .memory_item import MemoryItem, MemoryItemRelevance
from .utils import Embedding, get_embedding


class VectorMemoryProvider(MutableSet[MemoryItem]):
    @abc.abstractmethod
    def __init__(self, config: Config):
        pass

    def get(self, query: str) -> MemoryItemRelevance | None:
        """
        Gets the data from the memory that is most relevant to the given query.

        Args:
            data: The data to compare to.

        Returns: The most relevant Memory
        """
        result = self.get_relevant(query, 1)
        return result[0] if result else None

    def get_relevant(self, query: str, k: int, event_index: int) -> Sequence[MemoryItemRelevance]:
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

        relevances = self.score_memories_for_relevance(query)

        # take last k items and reverse
        #top_k_indices = np.argsort([r.score for r in relevances])[-k:][::-1]
        """time_index_list = []
        for m in self:
            print(m.metadata)
            if 'time'in m.metadata:
                time_index_list.append(m.metadata['time_index'])
            else:
                time_index_list.append(0)
        max_time = max(time_index_list)"""
        max_time = max([m.metadata['time_index'] for m in self if 'time_index' in m.metadata])
        combined_scores = []
        for r in relevances:
            relevant_score = r[0].score
            if 'time' in r[1].metadata:
                time_score = 0.99**(max_time - r[1].metadata['time'])
                relevant_score += time_score
            if 'importance' in r[1].metadata:
                importance_score = float(r[1].metadata['importance'])/10
                relevant_score += importance_score
            combined_scores.append(relevant_score)
        #top_k_indices = np.argsort(combined_scores)[-k:][::-1]
        #return [relevances[i] for i in top_k_indices]

        sorted_indices = np.argsort(combined_scores)[::-1]
        # only consider memories before event_index
        memory_rerank = []
        for i in sorted_indices:
            memory_i = relevances[i][1].metadata['time_index']
            if memory_i < event_index:
                memory_rerank.append(relevances[i])
        return memory_rerank[:k]

    def score_memories_for_relevance(
        self, for_query: str
    ) -> Sequence[MemoryItemRelevance]:
        """
        Returns MemoryItemRelevance for every memory in the index.
        Implementations may override this function for performance purposes.
        """
        e_query: Embedding = get_embedding(for_query)
        return [(m.relevance_for(for_query, e_query), m) for m in self]

    def get_stats(self) -> tuple[int, int]:
        """
        Returns:
            tuple (n_memories: int, n_chunks: int): the stats of the memory index
        """
        return len(self), functools.reduce(lambda t, m: t + len(m.e_chunks), self, 0)