import json
import os

RESULTS_FILE = "data/evaluation_results.json"
REPORT_FILE  = "data/group_evaluation_report.txt"

def generate_report():
    with open(RESULTS_FILE) as f:
        data = json.load(f)

    total   = len(data)
    correct = sum(1 for r in data if r.get('is_correct'))

    hard = [r for r in data if r.get('question_type') == 'hard']
    soft = [r for r in data if r.get('question_type') == 'soft']

    hard_correct = sum(1 for r in hard if r.get('is_correct'))
    soft_correct = sum(1 for r in soft if r.get('is_correct'))

    lines = []
    w = 60
    lines.append("=" * w)
    lines.append("  GROUP EVALUATION REPORT — RAW LLM BASELINE")
    lines.append("=" * w)
    lines.append(f"  Total questions : {total}")
    lines.append(f"  Overall accuracy: {correct/total:.2f} ({correct}/{total} correct)")
    lines.append("")
    lines.append("BREAKDOWN BY QUESTION TYPE")
    lines.append("-" * w)
    if hard:
        lines.append(f"  Hard knowledge: {hard_correct/len(hard):.2f} ({hard_correct}/{len(hard)} correct)")
    if soft:
        lines.append(f"  Soft knowledge: {soft_correct/len(soft):.2f} ({soft_correct}/{len(soft)} correct)")
    lines.append("")
    lines.append("BREAKDOWN BY ARTEFACT")
    lines.append("-" * w)

    artefacts = {}
    for r in data:
        title = r.get('artifact_title', 'Unknown')
        if title not in artefacts:
            artefacts[title] = {'correct': 0, 'total': 0}
        artefacts[title]['total'] += 1
        if r.get('is_correct'):
            artefacts[title]['correct'] += 1

    for title, scores in sorted(artefacts.items()):
        acc = scores['correct'] / scores['total']
        lines.append(f"  {title[:40]:<40} {acc:.2f} ({scores['correct']}/{scores['total']})")

    lines.append("")
    lines.append("=" * w)

    report = "\n".join(lines)
    print(report)

    with open(REPORT_FILE, "w") as f:
        f.write(report)
    print(f"\nReport saved → {REPORT_FILE}")

if __name__ == "__main__":
    generate_report()