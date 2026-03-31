import React, { useState, useEffect } from 'react'
import { Link, useParams, useLocation } from 'react-router-dom'
//import axios from 'axios'
//import Background from '../pictures/background.png'
//import Backgroundtext from '../text/background.json'
//import Agenttext from '../text/agent.json'
//import Charlie from '../pictures/agent/Charlie-Bucket.png'
//import Georgina from '../pictures/agent/Grandma-Georgina.png'
//import Josephine from '../pictures/agent/Grandma-Josephine.png'
//import George from '../pictures/agent/Grandpa-George.png'
//import Joe from '../pictures/agent/Grandpa-Joe.png'
//import MrBucket from '../pictures/agent/Mr-Bucket.png'
//import MrsBucket from '../pictures/agent/Mrs-Bucket.png'
//import MrWillyWonka from '../pictures/agent/Mr-Willy-Wonka.png'


import { Typography, Col, Row, Avatar, Space, Button } from 'antd'

const { Title, Paragraph, Text } = Typography

export default function Cacf () {
  //const [characterinfo, setCharacterinfo] = useState({})
  const { state } = useLocation()
  const { storyname } = useParams()
  const [charactername, setCharactername] = useState(state?.charactername || '')
  const [background, setBackground] = useState(state?.background || {})
  const [backgroundindex, setBackgroundindex] = useState(state?.backgroundindex || 0)
  const [agents, setAgents] = useState(state?.agents || {})
  const [mainchar, setMainchar] = useState(state?.mainchar || [])
  const isMuseum = storyname === "museum-experience"
    
  // 如果state为空，从JSON文件加载数据
  useEffect(() => {
    if (!state && storyname) {
      Promise.all([
        fetch(`/story/${storyname}/background.json`).then(r => r.json()),
        fetch(`/story/${storyname}/agent.json`).then(r => r.json())
      ])
        .then(([backgroundData, agentData]) => {
          setBackground(backgroundData)
          setBackgroundindex(0)
          setAgents(agentData)
          const maincharList = Object.keys(agentData)
          setMainchar(maincharList)
        })
        .catch(function (error) {
          console.log(error)
        })
    }
  }, [state, storyname])

  //useEffect(() => {
  //  var datain = {
  //    story: storyname,
  //  }
  //  axios
  //    .post('/apilocal/background', datain)
  //    .then(function (response) {
  //      console.log(response.data)
  //      //console.log(response.data.background_index)
  //      setBackground(response.data.background)
  //      setBackgroundindex(response.data.background_index)
  //      setAgents(response.data.agents)
  //      setMainchar(response.data.mainchar)

  //    })
  //    .catch(function (error) {
  //      console.log(error)
  //      setBackground(error)
  //    })

  //  //axios
  //  //  .get('/apilocal/agents')
  //  //  .then(function (response) {
  //  //console.log(response.data)
  //  //    setAgents(response.data.agents)
  //  //    setMainchar(response.data.mainchar)
  //  //  })
  //  //  .catch(function (error) {
  //  //    console.log(error)
  //  //    setAgents(error)
  //  //  })
  //}, [])


  const sectionStyle = {
    backgroundImage: background?.piclink ? `url(${background?.piclink})` : "none",//`url(${Background})`,
    backgroundPosition: "center",
    backgroundSize: "cover",
    backgroundRepeat: "no-repeat",
    width: "75vw",
    height: "95vh",
    opacity: "90%",
  }

  const selectcharacter = () => {
    if (charactername?.length !== 0) {
      var characterinfo = agents[charactername]
      var eventlistnobackground = []
      //console.log(characterinfo.event)
      //for (var i = 0; i < characterinfo.event.length; i++) {
      //  if (characterinfo.event[i] >= backgroundindex) {
      //    eventlistnobackground.push(characterinfo.event[i])
      //  }
      //}
      const events = Array.isArray(characterinfo?.event) ? characterinfo.event : [0]
      for (let i = 0; i < events.length; i++) {
        if (events[i] >= backgroundindex) eventlistnobackground.push(events[i])
      }
      //console.log(eventlistnobackground)

      return (
        <div>
          <Row>
            <Title level={4}
              className='Cacf-character-text'>
              {charactername}
            </Title>
            <Paragraph className='Cacf-character-text'>
              {characterinfo?.summary}
            </Paragraph>
          </Row>
          <Row>
            <p className='Cacf-choice-text'>Your Choice: {charactername}</p>
            <Link
              to={`/story/${storyname}/init`}
              state={{
                elist: eventlistnobackground,
                maincharacter: isMuseum ? "Visitor" : charactername,
                avatardict: agents,
                agentname: isMuseum ? charactername : undefined
              }}
            >
              <Button type="primary" shape="round" size={'large'} className='Cacf-button'>
                Start
              </Button>
            </Link>
            {isMuseum && (
              <Row style={{ marginTop: 20 }}>
                <Link to={`/story/${storyname}/browse`} className="Cacf-browse-link">
                  Browse the collection instead
                </Link>
              </Row>
            )}
          </Row>
        </div>
      )
    } else if (charactername?.length === 0) {
      return (
        <p className='Cacf-choice-text'>Please select one character to start.</p>
      )
    }
  }

  //console.log(agents['Charlie Bucket'])
  //console.log(charactername)
  //console.log(agents[charactername]['piclink'])
  //<Avatar src={Charlie} size={72} className='Cacf-character-avatar' tabindex="0" onClick={() => (setCharactername(cha))} />
  return (
    <div className='Cacf'>
      <div style={sectionStyle}>
        <Title level={3}
          style={{ margin: 20, }}
          className='Cacf-text-title'>
          {storyname.replace(/-/g, ' ')}
        </Title>
        <Paragraph
          style={{ margin: 20, fontSize: 18 }}
          className='Cacf-text'>
          {background?.background || ''}
        </Paragraph>
        <div className='Cacf-character-board'>
          <Title level={4}
            style={{ margin: 20 }}
            className='Cacf-choice-text'>
            <br />
            Choose your character and get ready for the story!
          </Title>
          <Row>
            <Col span={10}>
              <Row gutter={{ xs: 8, sm: 16, md: 24, lg: 32 }} >
                {mainchar?.map((cha) => (
                  <Col span={10}>
                    <Row className='Cacf-character-avatar-row'>
                      <Avatar
                        src={agents[cha]?.piclink || undefined}
                        size={72}
                        className='Cacf-character-avatar'
                        tabIndex={0}
                        onClick={() => setCharactername(cha)}
                      >
                        {cha.split(" ").slice(0,2).map(w => w[0]).join("")}
                      </Avatar>
                    </Row>
                    <Row>
                      <Space direction="horizontal" style={{ width: '100%', justifyContent: 'center', marginTop: '20px' }}>
                        <Text className='Cacf-character-name'>
                          {cha}
                        </Text>
                      </Space>
                    </Row>
                  </Col>
                ))}
              </Row>
            </Col>
            <Col span={14} >
              <Row>
                {selectcharacter()}
              </Row>
            </Col>
          </Row>
        </div>
      </div>
    </div>
  )
}
