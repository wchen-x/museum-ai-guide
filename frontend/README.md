# Museum Character Agent — Frontend

An interactive educational museum guide built with React.

This frontend was developed for the final-year project **AI-Generated Interactive Agents for Museum Experiences**. It allows visitors to browse museum artifacts, meet an associated AI guide character, and hold multi-turn conversations grounded in artifact-specific data.

Although the wider application still contains other story modes, the main feature developed for this project is the **`museum-experience`** mode.

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## Main Project Functionality

The museum mode adds:

- collection-based artifact browsing
- museum-specific event pages
- artifact and guide visual presentation
- multi-turn AI conversation about a selected artifact
- quick-question prompts
- browser-based voice playback

## Prerequisites

- Node.js 16+
- npm
- the backend API must be running

## Quick Start

In the project directory, first install dependencies:

```bash
npm install
```

Then start the frontend:

```bash
npm start
```

Runs the app in development mode.
Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

The backend must also be running separately before conversations will work correctly.

## Available Scripts

In the project directory, you can run:

### `npm start`

```bash
npm start
```
Runs the app in the development mode.
Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

The page will reload when you make changes.
You may also see any lint errors in the console.

### `npm test`
```bash
npm test
```
Launches the test runner in the interactive watch mode.
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`
```bash
npm run build
```
Builds the app for production to the `build` folder.
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

## Backend Dependency
This frontend expects the backend API to expose the museum conversation endpoints, including:
```
POST /init-conversation
POST /response
```
It also expects story data to be available under:
```
api/story/<storyname>/
```

## Project Structure

```
src/
├── App.js                          ← Route definitions
├── setupProxy.js                   ← API proxy configuration
└── components/
    ├── homepage/                   ← Homepage, navigation, about, contact pages
    ├── cacf/                       ← Story and character selection screen
    ├── initstory/                  ← Story initialisation screen
    ├── loadstory/                  ← Story loading screen
    ├── events/                     ← Event scene and background rendering
    └── dialogue/                   ← Conversation UI with AI characters
```

## Pages and Routes

| Route | Component | Description |
|---|---|---|
| `/` | Homepage | Landing page |
| `/about` | About | About the project |
| `/contact` | Contactus | Contact page |
| `/story/:storyname` | Cacf | Select a character for the chosen story |
| `/story/:storyname/load` | LoadStory | Load story data |
| `/story/:storyname/init` | InitStory | Initialise the conversation |
| `/story/:storyname/events` | Events | Play through the story events |

## Available Stories

Stories are loaded from `api/story/<storyname>/`. The following stories are included:

- `museum-experience` — Museum artifact guide
- `alices-adventures-in-wonderland`
- `charlie-and-chocolate-factory`

The main story relevant to this project is:
- `museum-experience`

## Team Contributions

This was a group project. The main contributions are:

- Fabiha Choudhury: overall frontend integration, project structure, README maintenance, and merge work across the project.
- Kwan Guo: the museum experience feature work, including the collection browsing flow, artifact selection, quick questions, voice support, and related conversation screens.
- Abdullahi Mohamed: safety tooling, input/output filters, smoke-test support, and related backend safeguards.
- Khadija Hashim: the evaluation scripts and datasets used for soft and hard question testing.
- Chen Wang: museum-story maintenance, including artifact metadata, runtime data, and prompt-context fixes for the museum experience.
- BLPXSPG: initial repository setup and early project scaffolding.

## Museum-Specific Frontend Features

The museum extension mainly adds:

- collection browsing through artifact cards
- artifact-linked guide selection
- event layout with artifact image and structured metadata
- guide image and description display
- quick-question prompts
- multi-turn conversation handling
- browser-based speech playback of guide replies

## Files Most Relevant to the Museum Extension

The museum feature is mainly implemented through:

- `src/App.js`
- `src/components/loadstory/`
- `src/components/events/`
- `src/components/dialogue/`
- `src/components/cacf/`
- `api/story/museum-experience/`

## Notes for Marking

To test the main project functionality:

1. run the backend first
2. run this frontend with `npm start`
3. open the museum mode
4. select `museum-experience`
5. choose an artifact and start interacting with the guide

The museum mode is the project-specific feature evaluated in the report.

## Learn More

This project was originally bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).

### Code Splitting

This section has moved here: [https://facebook.github.io/create-react-app/docs/code-splitting](https://facebook.github.io/create-react-app/docs/code-splitting)

### Analyzing the Bundle Size

This section has moved here: [https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size](https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size)

### Making a Progressive Web App

This section has moved here: [https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app](https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app)

### Advanced Configuration

This section has moved here: [https://facebook.github.io/create-react-app/docs/advanced-configuration](https://facebook.github.io/create-react-app/docs/advanced-configuration)

### Deployment

This section has moved here: [https://facebook.github.io/create-react-app/docs/deployment](https://facebook.github.io/create-react-app/docs/deployment)

### `npm run build` fails to minify

This section has moved here: [https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify](https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify)
