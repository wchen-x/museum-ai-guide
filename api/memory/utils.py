from typing import Any, overload

import numpy as np
import openai

from config import Config
#from autogpt.llm.utils import metered, retry_openai_api
#from logs import logger
from openai import OpenAI
import os

## TRYING TO GET SMOKE MODE UP AND RUNNING

#if in smoke mode open ai client not initialised since we dont need api calls and testing safety logic but if not created as per usual
SMOKE_MODE = os.getenv("SAFETY_SMOKE_MODE") == "1"

client = None

if not SMOKE_MODE:
    client = OpenAI()



from config.config import Config
cfg = Config()
# os.environ['OPENAI_API_KEY'] = cfg.openai_api_key

if (not SMOKE_MODE) and cfg.openai_api_key:
    os.environ["OPENAI_API_KEY"] = str(cfg.openai_api_key)

Embedding = list[np.float32] | np.ndarray[Any, np.dtype[np.float32]]
"""Embedding vector"""
TText = list[int]
"""Token array representing text"""


@overload
def get_embedding(input: str | TText) -> Embedding:
    ...


@overload
def get_embedding(input: list[str] | list[TText]) -> list[Embedding]:
    ...


#@metered
#@retry_openai_api()
def get_embedding(
    input: str | TText | list[str] | list[TText],
) -> Embedding | list[Embedding]:
    """Get an embedding from the ada model.

    Args:
        input: Input text to get embeddings for, encoded as a string or array of tokens.
            Multiple inputs may be given as a list of strings or token arrays.

    Returns:
        List[float]: The embedding.
    """
    cfg = Config()

    if SMOKE_MODE:
        raise RuntimeError("get_embedding() called in smoke mode but this should be impossible.")
    
    multiple = isinstance(input, list) and all(not isinstance(i, int) for i in input)

    if isinstance(input, str):
        input = input.replace("\n", " ")
    elif multiple and isinstance(input[0], str):
        input = [text.replace("\n", " ") for text in input]

    model = cfg.embedding_model
    if cfg.use_azure:
        kwargs = {"engine": cfg.get_azure_deployment_id_for_model(model)}
    else:
        kwargs = {"model": model}

    #logger.debug(
    #    f"Getting embedding{f's for {len(input)} inputs' if multiple else ''}"
    #    f" with model '{model}'"
    #    + (f" via Azure deployment '{kwargs['engine']}'" if cfg.use_azure else "")
    #)

    """embeddings = openai.Embedding.create(
        input=input,
        #api_key=cfg.azure_api_key,
        api_key=cfg.azure_api_key,
        **kwargs,
    ).data"""
    # print(cfg.openai_api_key)

    embeddings = client.embeddings.create(input = input, model='text-embedding-ada-002').data
    #embeddings = response['data']

    if not multiple:
        return embeddings[0].embedding

    embeddings = sorted(embeddings, key=lambda x: x.index)
    return [d.embedding for d in embeddings]


def batch(iterable, max_batch_length: int, overlap: int = 0):
    """Batch data from iterable into slices of length N. The last batch may be shorter."""
    # batched('ABCDEFG', 3) --> ABC DEF G
    if max_batch_length < 1:
        raise ValueError("n must be at least one")
    for i in range(0, len(iterable), max_batch_length - overlap):
        yield iterable[i : i + max_batch_length]