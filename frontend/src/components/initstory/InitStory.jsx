import React, { useState, useEffect } from 'react'
import { useLocation, useParams, useNavigate } from 'react-router-dom'
import { Spin, Button, Row  } from 'antd';

export default function InitStory({ storyname: storynameProp }) {
  const { state } = useLocation()
  const { storyname: routeStoryname, artifactId, } = useParams()
  const storyname = storynameProp || routeStoryname || 'museum-experience'
  const navigate = useNavigate()
  const [eventlist] = useState(state?.elist)
  const [maincharacter] = useState(state?.maincharacter)
  const [avatardict] = useState(state?.avatardict)
  const [initstate, setInitstate] = useState(0)
  const [agentname] = useState(state?.agentname)
  const [museumItem] = useState(state?.museumItem)

  useEffect(() => {
    if (!state?.elist) {
      const fallback = artifactId
        ? `/artifacts/${artifactId}`
        : storyname === 'museum-experience'
          ? `/story/${storyname}/browse`
          : `/story/${storyname}/load`

      navigate(fallback, { replace: true })
      return
    }
    setInitstate(1)
  }, [state, storyname, artifactId, navigate])
  
  const enterGallery = () => {
    const nextPath = artifactId
      ? `/chat/${artifactId}`
      : `/story/${storyname}/events`

    navigate(nextPath, {
      state: {
        elist: eventlist,
        maincharacter,
        avatardict,
        agentname,
        ...(museumItem ? { museumItem } : {}),
      },
    })
  }

  if (initstate === 0){
    return (
      <div className='Cacf'>
        <Row>
          <Spin tip="Preparing your visit…" size="large">
          </Spin> 
        </Row>
        <Row className='spincontent'>
          Initializing…
        </Row>         
      </div>
    )
  }
  return (
    <div className="Cacf">
      <Button shape="round" size="large" className="initebutton" onClick={enterGallery}>
        Enter gallery
      </Button>
    </div>
  )
}