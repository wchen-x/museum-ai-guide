import os
from mistralai.client import Mistral


def call_llm(prompt: str, model: str = "mistral-large-latest", temperature: float = 0.3) -> str:
    api_key = os.getenv("MISTRAL_API_KEY")

    if not api_key:
        raise ValueError("MISTRAL_API_KEY is not set.")

    client = Mistral(api_key=api_key)

    response = client.chat.complete(
        model=model,
        messages=[
            {"role": "user", "content": prompt}
        ],
        temperature=temperature,
    )

    return response.choices[0].message.content