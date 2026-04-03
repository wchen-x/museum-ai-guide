# Museum Character Agent — Frontend

An interactive educational museum guide. AI characters are generated from artifact data and hold conversations with visitors.

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## Prerequisites

- Node.js 16+
- The LLM backend must be running

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

The page will reload when you make changes.\
You may also see any lint errors in the console.

### `npm test`

Launches the test runner in the interactive watch mode.\
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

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

- `museum-experience` — British Museum artifact guide
- `alices-adventures-in-wonderland`
- `charlie-and-chocolate-factory`

## Learn More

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