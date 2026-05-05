import os, json
from flask import Flask, request, jsonify
from flask_cors import CORS
from pathlib import Path
from mistralai.client import Mistral
import time
import re

app = Flask(__name__)
CORS(app)

# get credentials from environment variables
MISTRAL_API_KEY = os.getenv("MISTRAL_API_KEY")
MISTRAL_AGENT_ID = os.getenv("MISTRAL_AGENT_ID")

if not MISTRAL_API_KEY:
    raise RuntimeError("MISTRAL_API_KEY not set")

if not MISTRAL_AGENT_ID:
    raise RuntimeError("MISTRAL_AGENT_ID not set")

client = Mistral(api_key=MISTRAL_API_KEY)

# conversation_id
CONV_META = {}

def extract_text(conv) -> str:
    if not conv or not getattr(conv, "outputs", None):
        return ""

    out0 = conv.outputs[0]
    content = getattr(out0, "content", "")

    # content can be a plain string
    if isinstance(content, str):
        return content

    # content can be a list (often list of strings)
    if isinstance(content, list) and len(content) > 0:
        first = content[0]
        if isinstance(first, str):
            return first
        if isinstance(first, dict):
            return first.get("text") or first.get("content") or ""
        return getattr(first, "text", str(first))

    # content can be a dict
    if isinstance(content, dict):
        return content.get("text") or content.get("content") or ""

    return str(content)

def clean_text(s: str) -> str:
    # cleaning up the text - removing "**", "*", etc.
    if not s:
        return ""
    s = s.replace("**", "").replace("*", "").replace("__", "").replace("`", "")
    s = re.sub(r"[ \t]+", " ", s).strip()
    return s

def extract_conversation_id(conv):
    # common attribute names
    for attr in ("conversation_id", "id"):
        if hasattr(conv, attr):
            return getattr(conv, attr)

    # pydantic / dict fallback
    dump_fn = getattr(conv, "model_dump", None)
    if callable(dump_fn):
        d = dump_fn()
        if isinstance(d, dict):
            if "conversation_id" in d:
                return d["conversation_id"]
            if "id" in d:
                return d["id"]
            # sometimes nested
            convo = d.get("conversation")
            if isinstance(convo, dict) and "id" in convo:
                return convo["id"]

    return None

def load_event_and_artifact(storyname: str, event_index: int):
    #story_dir = os.path.join(os.getcwd(), "story", storyname)
    #path = os.path.join(story_dir, "event.json")
    #with open(path, "r", encoding="utf-8") as f:
       # data = json.load(f)

    #events = data.get("event")
    #if events is None:
        #raise ValueError(f"event.json missing 'event' key: {path}")

    base = Path(__file__).resolve().parent
    path = base / "story" / storyname / "event.json"

    if not path.exists():
        raise FileNotFoundError(f"Missing event.json: {path}")
    
    data = json.loads(path.read_text(encoding="utf-8"))
    events = data.get("event")

    if not isinstance(events, list):
        raise ValueError(f"event.json missing 'event' list: {path}")

    if not (0 <= event_index < len(events)):
        event_index = 0

    event = events[event_index] or {}
    artifact = event.get("artifact") or {}
    return event, artifact

@app.route("/init-conversation", methods=["POST"])
def init_conversation():
    data = request.get_json() or {}

    agent = data.get("agent")
    if not agent:
        return jsonify({"error": "Missing 'agent' in request"}), 400
    storyname = data.get("storyname", "")
    event_index = int(data.get("event_index", 0))
    usercharacter = data.get("usercharacter", "Visitor")

    event, artifact = load_event_and_artifact(storyname, event_index)

    # Debug: verify we are reading the right artifact
    print("INIT story:", storyname, "event:", event_index, "agent:", agent, "artifact_name:", artifact.get("name"))

    rules = (
        f"You are {agent}, a museum guide.\n"
        f"The visitor is {usercharacter}.\n"
        "You are NOT the artifact. Do not claim you are a different object (e.g., a painting).\n"
        "You must teach about the artifact described below.\n"
        "Use only the artifact metadata below. If a field is missing, say it is unknown.\n"
        "In your first 2 sentences, mention: Name, Date/Period, Origin.\n"
        "Do not include stage directions.\n"
        "No roleplay formatting like *...* or *(...)*.\n"
        "Plain text only.\n"
        "Keep replies 2–5 sentences.\n"
        "Do not reintroduce the artifact every turn.\n"
        "After answering, ask exactly one follow-up question that helps the visitor continue.\n"
        "If the visitor is vague, offer two options to choose from.\n"
    )
    
    artifact_block = (
        "Artifact metadata:\n"
        f"- Name: {artifact.get('name','unknown')}\n"
        f"- Date/Period: {artifact.get('date','unknown')}\n"
        f"- Origin: {artifact.get('origin','unknown')}\n"
        f"- Material: {artifact.get('material','unknown')}\n"
        f"- Function: {artifact.get('function','unknown')}\n"
        f"- Current location: {artifact.get('current_location','unknown')}\n"
        f"- Description: {artifact.get('description','unknown')}\n"
    )

    event_block = (
        "Context of this moment:\n"
        f"- Event: {event.get('event','')}\n"
        f"- Location: {event.get('location','')}\n"
        f"- Description: {event.get('description','')}\n"
    )

    prompt = rules + "\n" + artifact_block + "\n" + event_block + "\nStart the conversation."

    conv = client.beta.conversations.start(
        agent_id=MISTRAL_AGENT_ID,
        inputs=prompt
    )

    text = clean_text(extract_text(conv))

    conv_id = extract_conversation_id(conv)
    if conv_id:
        CONV_META[conv_id] = {
            "agent": agent,
            "storyname": storyname,
            "event_index": event_index,
        }
    return jsonify({
        "response": text,
        "conversation_id": conv_id
    })

@app.route("/response", methods=["POST"])
def respond():
    data = request.get_json(silent=True) or {}

    user_msg = (data.get("response") or "").strip()
    conv_id = data.get("conversation_id")

    if not conv_id:
        return jsonify({"response": "Missing conversation_id"}), 400
    if not user_msg:
        return jsonify({"response": "Empty message"}), 400

    meta = CONV_META.get(conv_id, {})

    # lock agent from init-time if available
    agent = meta.get("agent") or data.get("agent")
    if not agent:
        return jsonify({"error": "Missing 'agent' in request"}), 400

    # lock story/event from init-time if available
    storyname = meta.get("storyname") or data.get("storyname", "")
    event_index = meta.get("event_index")
    if event_index is None:
        event_index = int(data.get("event_index", 0))
    else:
        event_index = int(event_index)

    # character-agnostic persona rules (works for any agent name)
    reminder = (
        f"You are {agent}, a museum guide.\n"
        f"Your name is exactly '{agent}'. Never claim to be any other person.\n"
        "Stay in the same persona (tone, background, expertise) for the entire conversation.\n"
        "Do not mention or impersonate any other guide.\n"
        "Speak only about the CURRENT artifact and event for this conversation.\n"
        "If the visitor asks about a different artifact, say you can only discuss the current one.\n"
        "Plain text only. No markdown. No stage directions.\n"
        "Answer the visitor's last question directly first.\n"
        "Keep it natural and concise (1–3 sentences).\n"
        "Ask exactly one follow-up question that is specific and tied to the visitor's question.\n"
    )

    artifact_anchor = ""
    event_anchor = ""

    if storyname:
        event, artifact = load_event_and_artifact(storyname, event_index)

        artifact_anchor = (
            "Current artifact (do not change):\n"
            f"- Name: {artifact.get('name','unknown')}\n"
            f"- Date/Period: {artifact.get('date','unknown')}\n"
            f"- Origin: {artifact.get('origin','unknown')}\n"
            f"- Material: {artifact.get('material','unknown')}\n"
            f"- Function: {artifact.get('function','unknown')}\n"
            f"- Current location: {artifact.get('current_location','unknown')}\n"
            f"- Description: {artifact.get('description','unknown')}\n"
            f"- Panel count: {artifact.get('panel_count','unknown')}\n"
            f"- Commission context: {artifact.get('commission_context','unknown')}\n"
        )

        event_anchor = (
            "Current context:\n"
            f"- Event: {event.get('event','')}\n"
            f"- Location: {event.get('location','')}\n"
            f"- Description: {event.get('description','')}\n"
        )

    prompt = reminder
    if artifact_anchor:
        prompt += "\n" + artifact_anchor
    if event_anchor:
        prompt += "\n" + event_anchor
    prompt += f"\nVisitor: {user_msg}"

    conv = client.beta.conversations.append(
        conversation_id=conv_id,
        inputs=prompt
    )

    text = clean_text(extract_text(conv))
    conv_id_out = extract_conversation_id(conv) or conv_id

    if conv_id not in CONV_META:
        CONV_META[conv_id] = {"agent": agent, "storyname": storyname, "event_index": event_index}
    if conv_id_out and conv_id_out not in CONV_META:
        CONV_META[conv_id_out] = CONV_META[conv_id]

    return jsonify({
        "response": text,
        "conversation_id": conv_id_out
    })

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5004, debug=True)
