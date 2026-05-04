# AI-Generated Interactive Agents for Museum Experiences

An interactive educational museum guide that allows visitors to browse museum artifacts, meet an associated AI guide character, and hold multi-turn conversations grounded in artifact-specific data.

This project was developed for the final-year project **AI-Generated Interactive Agents for Museum Experiences**.

The main project-specific feature is the **`museum-experience`** mode.

## Team Contributions

This was a group project. The main contributions are:

- Fabiha Choudhury: overall frontend integration, project structure, README maintenance, and merge work across the project.
- Kwan Guo: the museum experience feature work, including the collection browsing flow, artifact selection, quick questions, voice support, and related conversation screens.
- Abdullahi Mohamed: safety tooling, input/output filters, smoke-test support, and related backend safeguards.
- Khadija Hashim: the evaluation scripts and datasets used for soft and hard question testing.
- Chen Wang: museum-story maintenance and multimodal interface integration for the museum experience, including artifact metadata, runtime data, prompt-context fixes, guide and artifact imagery, and browser-based voice playback.
- BLPXSPG: initial repository setup and early project scaffolding.

## Main Project Functionality

The museum mode includes:

- collection-based artifact browsing
- museum-specific event pages
- artifact and guide visual presentation
- multi-turn AI conversation about a selected artifact
- quick-question prompts
- browser-based voice playback

## Project Structure

- `frontend/` — React frontend for browsing, event display, and conversation UI
- `api/` — backend API for conversation initialisation, response generation, and artifact-grounded guide behaviour
- `README.md` — main project instructions

## System Overview

- React frontend sends API requests to the Flask backend
- Backend loads artifact + guide context
- Backend constructs constrained prompt
- Mistral agent generates response
- Response returned and rendered in UI
- Backend enforces artifact-specific grounding to reduce hallucination

## Prerequisites

Before running the project, make sure you have:

- Python 3
- pip
- Node.js
- npm
- Mistral API key
- Mistral agent ID

## Quick Start

### 1. Start the backend

Open a terminal in the project root and run:

```bash
cd api
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
export MISTRAL_API_KEY="your_api_key_here"
export MISTRAL_AGENT_ID="your_agent_id_here"
python main_mistral.py
```

### 2. Start the frontend

Open a second terminal in the project root and run:

```bash
cd frontend
npm install
npm start
```

The frontend runs at `http://localhost:3000`

## Running the Main Museum Flow

Once both backend and frontend are running:

1. open `http://localhost:3000`
2. enter the museum mode
3. select the `museum-experience` story
4. choose an artifact and associated guide
5. begin the conversation

The main tested configuration during development and evaluation used:

- story: `museum-experience`
- event: `0`
- agent: `Brother Albrecht von Magdeburg`
- artifact: `Magdeburg Ivories`

## Notes for Marking

This repository contains both the frontend and backend required for the museum guide system.

To test the main project functionality:

1. run the backend first
2. run this frontend with `npm start`
3. open the museum mode
4. select `museum-experience`
5. choose an artifact and start interacting with the guide

The museum mode is the project-specific feature evaluated in the report.

## Troubleshooting

### `react-scripts: command not found`

Frontend dependencies are not installed:

```bash
cd frontend
npm install
```

### `ImportError: cannot import name 'Mistral'`

The backend requires a compatible Mistral SDK version:

```python
from mistralai import Mistral
```

If the page loads but the guide does not respond:

- check that the backend is running
- check that the Mistral environment variables are set correctly
- check that the expected endpoints are available
- check proxy or port configuration if API requests fail

If voice playback does not work:

- check whether the browser supports speech synthesis
- check browser audio permissions
