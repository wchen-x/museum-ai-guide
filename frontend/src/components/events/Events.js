import React, { useState, useEffect } from 'react'
import { useLocation, useParams } from "react-router-dom"
import Dialogue from '../dialogue/Dialogue'
import { Typography } from 'antd'

const { Title } = Typography

export default function Events () {
  const { state } = useLocation()
  console.log("Events state:", state)
  const { storyname } = useParams()
  const [eventlist] = useState(state.elist)
  const [maincharacter] = useState(state.maincharacter)
  const [avatardict] = useState(state.avatardict)
  const [currentevent, setCurrentevent] = useState({ 'conversation': [], 'description': '', 'event': '', 'location': '', 'charinfo': {}, 'character': [], 'voicelink': [] })
  const [currentdialogue, setCurrentdialogue] = useState([])
  const [sectionStyle, setSectionStyle] = useState({})

  // 从本地JSON文件加载事件数据
  useEffect(() => {
    if (eventlist && eventlist.length > 0 && storyname) {
      fetch(`/story/${storyname}/event.json`)
        .then(response => response.json())
        .then(data => {
          // 根据eventlist[0]找到对应的事件
          const eventIndex = eventlist[0]
          console.log('Loading event index:', eventIndex, 'from eventlist:', eventlist)
          console.log('Available events:', data.event?.length)
          if (data.event && data.event[eventIndex]) {
            const eventData = data.event[eventIndex]
            console.log('Loaded event data:', eventData)
            setCurrentevent(eventData)
            setCurrentdialogue(eventData.conversation || [])
          } else {
            console.error('Event index out of range:', eventIndex, 'Available events:', data.event?.length)
            // 如果索引超出范围，使用第一个事件
            if (data.event && data.event.length > 0) {
              console.log('Using first event instead')
              setCurrentevent(data.event[0])
              setCurrentdialogue(data.event[0].conversation || [])
            }
          }
        })
        .catch(function (error) {
          console.log('Error loading event:', error)
        })
    }
  }, [eventlist, storyname])

  useEffect(() => {
    if (currentevent && currentevent['loclink']) {
      console.log('Setting background with loclink:', currentevent['loclink'])
      setSectionStyle({
        backgroundImage: `url(${currentevent['loclink']})`,
        backgroundPosition: "center",
        backgroundSize: "cover",
        backgroundRepeat: "no-repeat",
        width: "100%",
        minHeight: "100vh",
        opacity: "0.8",
      })
    } else {
      console.log('No loclink found in currentevent:', currentevent)
    }
  }, [currentevent])

  const mergedCharinfo = { ...(avatardict || {}), ...(currentevent.charinfo || {}) }
  const mergedCharlist =
    (currentevent.character && currentevent.character.length > 0)
      ? currentevent.character
      : Object.keys(mergedCharinfo)

  return (
    <div className="Events">
      <div style={sectionStyle}>
        {currentevent.event && (
          <div style={{
            display: 'flex',
            gap: '24px',
            alignItems: 'stretch',
            margin: '20px 40px',
            }}
          >
            <div className='black-bubble' style={{ flex: 2.2, margin: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
              <Title level={4}
                style={{ marginLeft: 60, marginTop: 0, marginBottom: 10, }}
                className='Event-text'>
                {currentevent.event}
              </Title>
              <Title level={5}
                style={{ marginLeft: 60, marginRight: 60, marginBottom: 0, marginTop: 0, }}
                className='Event-text'
              >
                {currentevent.description}
              </Title>
            </div>
            
            {currentevent.artifact?.piclink && (
              <div className='black-bubble' style={{ flex: 1.0, margin: 0, padding: 12, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                <div style={{ borderRadius: 40, overflow: 'hidden', width: '100%', aspectRatio: '16/9' }}>
                  <img
                    src={currentevent.artifact.piclink}
                    alt={currentevent.artifact.name || 'artifact'}
                    style={{
                        width: '100%',
                        height: '1005',
                        objectFit: 'cover',
                        display: 'block',
                    }}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        <div className='Event-dia-place'>
          <Dialogue 
            currenteventindex={eventlist?.[0] ?? 0}
            dialist={currentdialogue} 
            maincharacter={maincharacter} 
            voicelink={currentevent.voicelink} 
            charinfo={mergedCharinfo} 
            charlist={mergedCharlist}
            storyname={storyname}
            agentname={state?.agentname}
            eventData={currentevent}
          />
        </div>
      </div>
    </div >
  )
}
