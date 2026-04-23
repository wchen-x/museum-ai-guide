# Museum Character Agent — Backend

Backend API and conversation agent for the museum guide system.

This backend is responsible for loading story and artifact context, constructing museum-specific prompts, starting conversations, handling follow-up responses, and keeping the guide anchored to the selected artifact across multiple turns.

## Main Responsibilities

The backend handles:

- conversation initialisation
- multi-turn response generation
- prompt construction
- artifact and guide context loading
- conversation state tracking
- out-of-scope response control

## Prerequisites

Before running the backend, make sure you have:

- Python 3
- pip
- a virtual environment set up
- all required Python dependencies installed
- a valid Mistral API key
- a valid Mistral agent ID

## Quick Start

In the project root, move into the `api` directory and activate the virtual environment:

```bash
cd api
source venv/bin/activate
```

Set the required environment variables:

```bash
export MISTRAL_API_KEY="your_api_key_here"
export MISTRAL_AGENT_ID="your_agent_id_here"
```

Then start the backend:

```bash
python main_mistral.py
```

## Main Endpoints
The frontend expects the backend to expose the following endpoints:

- `POST /init-conversation`
- `POST /response`

### `POST /init-conversation`

Used to start a new museum conversation.

The frontend sends the selected guide, story name, event index, and user context.
The backend loads the relevant artifact and event metadata, builds the initial prompt, and starts a conversation.

### `POST /response`

Used for later turns in the same conversation.

The frontend sends the latest user message together with the stored conversation identifier.
The backend reloads the correct guide and artifact context and generates the next response.

## Main Tested Configuration

During development and evaluation, the main tested configuration used:

- story: `museum-experience`
- event: `0`
- agent: `Brother Albrecht von Magdeburg`
- artifact: `Magdeburg Ivories`

## Story Data

The backend expects story data to be available under a structure similar to:

`api/story/<storyname>/`

For museum mode, the main relevant story is:

`museum-experience`

## Backend Behaviour

The backend is designed to:

- keep the conversation focused on the selected artifact
- preserve the selected guide identity
- support multi-turn follow-up interaction
- redirect unsupported or out-of-scope prompts back towards the current artifact

## Important Backend Files

The most relevant backend files are:

- `main_mistral.py` — backend entry point
- story loading logic
- prompt construction logic
- conversation state management logic
- museum story data under `api/story/museum-experience/`

## Notes

If the frontend loads but the guide does not respond:

- check that the backend is running
- check that `MISTRAL_API_KEY` and `MISTRAL_AGENT_ID` are set correctly
- check that the expected endpoints are available
- check that story data is present in the correct location
