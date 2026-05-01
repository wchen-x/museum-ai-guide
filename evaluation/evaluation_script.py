import json
from typing import List, Dict
import time
from api.config.llm_client import call_llm  # your existing function

INPUT_FILE = "data/full_testing_set.json"
OUTPUT_FILE = "data/evaluation_results.json"

def load_dataset(path: str) -> List[Dict]:
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)


def normalize(text: str) -> str:
    return text.lower().strip()


def is_correct(response: str, correct_answer: str, options: List[str]) -> bool:
    response_norm = normalize(response).rstrip(".")
    correct_norm = normalize(correct_answer).rstrip(".")

    for option in options:
        option_norm = normalize(option).rstrip(".")
        if option_norm == response_norm:
            return option_norm == correct_norm
        
    return False

def ask_agent(question: str, options: List[str]) -> str:
    formatted_options = "\n".join(f"- {opt}" for opt in options)
    prompt = f"""
You are answering a multiple-choice question.    

Choose exactly one answer from the provided options.
Return only the exact option text.
Do not explain your answer.
Do not return anything except one option.

Question: {question}
Options: {formatted_options}
"""
    for attempt in range(3):
        try:
            time.sleep(2)
            return call_llm(prompt).strip()
        except Exception as e:
            if "429" in str(e) and attempt < 2:
                print(f"  Rate limited — waiting 10s...")
                time.sleep(10)
            else:
                raise
    return call_llm(prompt).strip()


def evaluate(dataset: List[Dict]) -> List[Dict]:
    results = []
    correct_count = 0
    total_evaluated = 0

    for item in dataset:
        if "options" not in item:
            print("Missing options in item:")
            print(json.dumps(item, indent=2))
            continue

        question = item["question"]
        options = item["options"]
        correct_answer = item["correct_answer"]

        response = ask_agent(question, options)
        correct = is_correct(response, correct_answer, options)

        total_evaluated += 1
        if correct:
            correct_count += 1

        results.append({
            "id": item.get("id"),
            "artifact_title": item.get("artifact_title"),
            "question_type": item.get("question_type"),
            "source_field": item.get("source_field"),
            "question": question,
            "correct_answer": correct_answer,
            "agent_response": response,
            "is_correct": correct
        })
        print(f"Q: {question}")
        print(f"Options:")
        for option in options:
            print(f"  - {option}")
        print(f"Correct Answer: {correct_answer}")
        print(f"A: {response}")
        print(f"Correct: {correct}\n")  

    accuracy = correct_count / total_evaluated if total_evaluated else 0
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