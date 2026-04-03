import React, { useState, useEffect }from 'react'
import { Link, useLocation, useParams, useNavigate } from 'react-router-dom'
import { Spin, Button, Row  } from 'antd';

export default function InitStory() {
  const { state } = useLocation()
  const navigate = useNavigate()
  const [eventlist] = useState(state?.elist)
  const [maincharacter] = useState(state?.maincharacter)
  const [avatardict] = useState(state?.avatardict)
  const [initstate, setInitstate] = useState(0)
  const { storyname } = useParams()
  const [agentname] = useState(state?.agentname)
  const [museumItem] = useState(state?.museumItem)

  useEffect(() => {
    if (!state || !state.elist) {
      const fallback = storyname === 'museum-experience'
        ? `/story/${storyname}/browse`
        : `/story/${storyname}/load`
      navigate(fallback, { replace: true })
      return
    }
    setInitstate(1)
  }, [state, storyname, navigate])
  
  if (initstate == 0){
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
}else if (initstate==1){
  return(
    <div className='Cacf'>
      <Link to={"/story/" + `${storyname}` + "/events"} state={{ elist: eventlist, maincharacter: maincharacter, avatardict:avatardict, agentname:agentname, ...(museumItem ? { museumItem } : {}) }}>
        <Button shape="round" size={'large'} className='initebutton'> 
          Enter gallery
        </Button>
      </Link> 
    </div>
  )
}
}
