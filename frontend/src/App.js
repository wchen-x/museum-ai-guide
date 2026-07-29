import './App.css'
import Cacf from './components/cacf/Cacf'
import InitStory from './components/initstory/InitStory'
import LoadStory from './components/loadstory/LoadStory'
import Homepage from './components/homepage/Homepage'
import UserInput from './components/homepage/UserInput'
import About from './components/homepage/About'
import Contactus from './components/homepage/Contactus'
import NavBar from './components/homepage/NavBar'
import Events from './components/events/Events'
import MuseumBrowse from './components/museum/MuseumBrowse'
import ArtifactDetails from './components/museum/ArtifactDetails'
import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { Layout, theme } from 'antd'

const { Content } = Layout

function App () {
  const {
    token: { colorBgContainer },
  } = theme.useToken()

  return (
    <Router>
      <Layout style={{ height: '100vh', overflow: 'hidden' }}>
        <NavBar />

        <Content
          className="page-content"
          style={{
            overflowY: 'auto',
            paddingTop: 56,
            background: colorBgContainer,
          }}
        >
          <Routes>
            {/* New standalone museum flow */}
            <Route
              path="/"
              element={
                <MuseumBrowse storyname="museum-experience" />
              }
            />

            <Route
              path="/artifacts"
              element={
                <MuseumBrowse storyname="museum-experience" />
              }
            />

            <Route
              path="/artifacts/:artifactId"
              element={
                <ArtifactDetails storyname="museum-experience" />
              }
            />

            <Route
              path="/visit/:artifactId"
              element={<InitStory storyname="museum-experience" />}
            />

            <Route
              path="/chat/:artifactId"
              element={<Events storyname="museum-experience" />}
            />

            {/* Original homepage */}
            <Route path="/legacy-home" element={<Homepage />} />

            <Route path="/user-input" element={<UserInput />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contactus />} />

            {/* Existing legacy story routes */}
            <Route
              path="/story/:storyname/browse"
              element={<MuseumBrowse />}
            />

            <Route path="/story/:storyname" element={<Cacf />} />

            <Route
              path="/story/:storyname/load"
              element={<LoadStory />}
            />

            <Route
              path="/story/:storyname/init"
              element={<InitStory />}
            />

            <Route
              path="/story/:storyname/events"
              element={<Events />}
            />
          </Routes>
        </Content>
      </Layout>
    </Router>
  )
}

export default App
