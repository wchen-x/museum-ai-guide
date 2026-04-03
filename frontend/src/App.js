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
      <Layout style={{ height: "100vh", overflow: "hidden"}}>
        <NavBar />
        <Content className="page-content"
          style={{
            overflowY: "auto",
            paddingTop: 56,
            background: colorBgContainer,
          }}>
          <div>
            <Routes>
              <Route exact path="/" element={<Homepage />} />
              <Route exact path="/user-input" element={<UserInput />} />
              <Route exact path="/about" element={<About />} />
              <Route exact path="/contact" element={<Contactus />} />
              <Route exact path="/story/:storyname/browse" element={<MuseumBrowse />} />
              <Route exact path="/story/:storyname" element={<Cacf />} />
              <Route exact path="/story/:storyname/load" element={<LoadStory />} />
              <Route exact path="/story/:storyname/init" element={<InitStory />} />
              <Route exact path="/story/:storyname/events" element={<Events />} />

            </Routes>
          </div>
        </Content>
      </Layout>
    </Router>

  )
}

export default App
