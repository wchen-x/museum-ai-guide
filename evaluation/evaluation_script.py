import json
from typing import List, Dict
from api.config.llm_client import call_llm  # your existing function

INPUT_FILE = "data/full_testing_set.json"
OUTPUT_FILE = "data/evaluation_results.json"

def load_dataset(path: str) -> List[Dict]:
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)


def normalize(text: str) -> str:
    return text.lower().strip()


def is_correct(response: str, correct_answer: str) -> bool:
    return normalize(correct_answer) in normalize(response)


def ask_agent(question: str) -> str:
    prompt = f"""
    Answer the following question concisely.

    Question: {question}
    """
    return call_llm(prompt)


def evaluate(dataset: List[Dict]) -> List[Dict]:
    results = []
    correct_count = 0

    for item in dataset:
        question = item["question"]
        correct_answer = item["correct_answer"]

        response = ask_agent(question)

        correct = is_correct(response, correct_answer)

        if correct:
            correct_count += 1

        results.append({
            "question": question,
            "correct_answer": correct_answer,
            "agent_response": response,
            "is_correct": correct
        })
        print(f"Q: {question}")
        print(f"Correct Answer: {correct_answer}")
        print(f"A: {response}")
        print(f"Correct: {correct}\n")  

    accuracy = correct_count / len(dataset)

    print(f"Accuracy: {accuracy:.2f}")

    return results


def save_results(results: List[Dict], path: str):
    with open(path, "w", encoding="utf-8") as f:
        json.dump(results, f, indent=2)


def main():
    dataset = load_dataset(INPUT_FILE)
    results = evaluate(dataset)
    save_results(results, OUTPUT_FILE)


if __name__ == "__main__":
    main()