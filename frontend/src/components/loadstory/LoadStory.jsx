import React, { useState, useEffect }from 'react'
import { Link, useParams } from 'react-router-dom'
import { Spin, Button, Row, Alert } from 'antd';
import { ReloadOutlined } from '@ant-design/icons'

export default function LoadStory() {

  const [initstate, setInitstate] = useState(0)
  const [charactername, setCharactername] = useState('')
  const [background, setBackground] = useState('')
  const [backgroundindex, setBackgroundindex] = useState([])
  const [agents, setAgents] = useState([])
  const [mainchar, setMainchar] = useState([])
  const [loadError, setLoadError] = useState(null)
  const [retryToken, setRetryToken] = useState(0)
  const { storyname } = useParams()
  const isMuseum = storyname === 'museum-experience'
 
  useEffect(() => {
    if (!storyname) return
    setInitstate(0)
    setLoadError(null)
    Promise.all([
      fetch(`/story/${storyname}/background.json`).then(r => {
        if (!r.ok) throw new Error('background')
        return r.json()
      }),
      fetch(`/story/${storyname}/agent.json`).then(r => {
        if (!r.ok) throw new Error('agents')
        return r.json()
      })
    ])
      .then(([backgroundData, agentData]) => {
        setBackground(backgroundData)
        setBackgroundindex(0)
        setAgents(agentData)
        const maincharList = Object.keys(agentData)
        setMainchar(maincharList)
        setInitstate(1)
      })
      .catch(function (error) {
        console.log(error)
        setLoadError('Could not load this story. Check that files exist and try again.')
        setInitstate(-1)
      })
  }, [storyname, retryToken])
  
  if (initstate == 0){
  return (
    <div className='Cacf' role="status" aria-live="polite" aria-busy="true">
      <Row>
      <Spin tip={isMuseum ? 'Loading gallery…' : 'Loading'} size="large">
      </Spin> 
      </Row>
      <Row className='spincontent'>
      {isMuseum ? 'Preparing the museum experience…' : 'Loading…'}
      </Row>         
    </div>
  )
}

if (initstate === -1) {
  return (
    <div className="Cacf museum-load-error">
      <Alert
        type="error"
        showIcon
        message="Something went wrong"
        description={loadError}
        action={
          <Button
            type="primary"
            size="large"
            icon={<ReloadOutlined />}
            onClick={() => {
              setRetryToken((t) => t + 1)
            }}
          >
            Retry
          </Button>
        }
        style={{ maxWidth: 480, textAlign: 'left' }}
      />
      <Row style={{ marginTop: 24 }}>
        <Link to="/">Back to home</Link>
      </Row>
    </div>
  )
}

if (initstate==1){
  return(
    <div className='Cacf'>
      <Link to={"/story/" + `${storyname}` } state={{ charactername:charactername,background:background,backgroundindex:backgroundindex,agents:agents,mainchar:mainchar}}>
        <Button shape="round" size={'large'} className='initebutton'> 
          Continue
        </Button>
      </Link> 
    </div>
  )
}
}
