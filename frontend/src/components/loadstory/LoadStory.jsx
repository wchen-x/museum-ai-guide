import React, { useState, useEffect }from 'react'
import { Link, useParams } from 'react-router-dom'
import { Spin, Button, Row  } from 'antd';

export default function LoadStory() {

  const [initstate, setInitstate] = useState(0)
  const [charactername, setCharactername] = useState('')
  const [background, setBackground] = useState('')
  const [backgroundindex, setBackgroundindex] = useState([])
  const [agents, setAgents] = useState([])
  const [mainchar, setMainchar] = useState([])
  const { storyname } = useParams()
 
  useEffect(() => {
    if (storyname) {
      // 从本地JSON文件加载数据
      Promise.all([
        fetch(`/story/${storyname}/background.json`).then(r => r.json()),
        fetch(`/story/${storyname}/agent.json`).then(r => r.json())
      ])
        .then(([backgroundData, agentData]) => {
          setBackground(backgroundData)
          setBackgroundindex(0) // 示例数据，设为0
          setAgents(agentData)
          // 从agentData中提取主要角色列表
          const maincharList = Object.keys(agentData)
          setMainchar(maincharList)
          setInitstate(1)
        })
        .catch(function (error) {
          console.log(error)
          setBackground(error)
        })
    }
  }, [storyname])
  
  if (initstate == 0){
  return (
    <div className='Cacf'>
      <Row>
      <Spin tip="Loading" size="large">
      </Spin> 
      </Row>
      <Row className='spincontent'>
      Loading...
      </Row>         
    </div>
  )
}else if (initstate==1){
  return(
    <div className='Cacf'>
      <Link to={"/story/" + `${storyname}` } state={{ charactername:charactername,background:background,backgroundindex:backgroundindex,agents:agents,mainchar:mainchar}}>
        <Button  shape="round" size={'large'} className='initebutton'> 
          Let's Go!
        </Button>
      </Link> 
    </div>
  )
}
}
