import React, { useState, useEffect }from 'react'
import { Link,useLocation,useParams } from 'react-router-dom'
import { Spin, Button, Row  } from 'antd';

export default function InitStory() {
  const { state } = useLocation()
  const [eventlist] = useState(state.elist)
  const [maincharacter] = useState(state.maincharacter)
  const [avatardict] = useState(state.avatardict)
  const [initstate, setInitstate] = useState(0)
  const { storyname } = useParams()
  const [agentname] = useState(state.agentname)

  useEffect(() => {
    // 不再需要API调用，直接设置为完成状态
    setInitstate(1)
  }, [])
  
  if (initstate == 0){
  return (
    <div className='Cacf'>
      <Row>
      <Spin tip="Loading" size="large">
      </Spin> 
      </Row>
      <Row className='spincontent'>
      Initializing...
      </Row>         
    </div>
  )
}else if (initstate==1){
  return(
    <div className='Cacf'>
      <Link to={"/story/" + `${storyname}` + "/events"} state={{ elist: eventlist, maincharacter: maincharacter, avatardict:avatardict, agentname:agentname }}>
        <Button  shape="round" size={'large'} className='initebutton'> 
          Let's Go!
        </Button>
      </Link> 
    </div>
  )
}
}
