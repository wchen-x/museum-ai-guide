import React, { useState, useEffect } from 'react'
import { useLocation, useParams, useNavigate } from "react-router-dom"
import Dialogue from '../dialogue/Dialogue'
import { Typography, Spin } from 'antd'

const { Title } = Typography

export default function Events ({
  storyname: storynameProp,
}) {
    const { state } = useLocation()
    const navigate = useNavigate()
    const {
      storyname: routeStoryname,
      artifactId,
    } = useParams()

    const storyname =
      storynameProp ||
      routeStoryname ||
      'museum-experience'
    const [eventlist] = useState(state?.elist)
    const [maincharacter] = useState(state?.maincharacter)
    const [avatardict] = useState(state?.avatardict)
    const [museumItem] = useState(state?.museumItem)
    const [collectionMeta, setCollectionMeta] = useState(null)
    const [currentevent, setCurrentevent] = useState({ 'conversation': [], 'description': '', 'event': '', 'location': '', 'charinfo': {}, 'character': [], 'voicelink': [] })
    const [currentdialogue, setCurrentdialogue] = useState([])
    const [sectionStyle, setSectionStyle] = useState({})
    const isMuseum = storyname === 'museum-experience'

  useEffect(() => {
    if (!state?.elist) {
      const fallback = artifactId
        ? `/artifacts/${artifactId}`
        : storyname === 'museum-experience'
          ? `/story/${storyname}/browse`
          : `/story/${storyname}/load`

      navigate(fallback, { replace: true })
    }
  }, [state, storyname, artifactId, navigate])

  useEffect(() => {
    if (eventlist && eventlist.length > 0 && storyname) {
      fetch(`/story/${storyname}/event.json`)
        .then(response => response.json())
        .then(data => {
          const eventIndex = eventlist[0]
          if (data.event && data.event[eventIndex]) {
            const eventData = data.event[eventIndex]
            setCurrentevent(eventData)
            setCurrentdialogue(eventData.conversation || [])
          } else if (data.event && data.event.length > 0) {
            setCurrentevent(data.event[0])
            setCurrentdialogue(data.event[0].conversation || [])
          }
        })
        .catch(function (error) {
          console.log('Error loading event:', error)
        })
    }
  }, [eventlist, storyname])

  useEffect(() => {
    if (!isMuseum || !storyname || !eventlist?.length) return
    fetch(`/story/${storyname}/collections.json`)
      .then((r) => r.json())
      .then((data) => {
        const idx = eventlist[0]
        const item = data.items?.find((i) => i.eventIndex === idx)
        setCollectionMeta(item || null)
      })
      .catch(() => setCollectionMeta(null))
  }, [isMuseum, storyname, eventlist])

  useEffect(() => {
    if (currentevent && currentevent['loclink']) {
      setSectionStyle({
        backgroundImage: `url(${currentevent['loclink']})`,
        backgroundPosition: "center",
        backgroundSize: "cover",
        backgroundRepeat: "no-repeat",
        width: "100%",
        minHeight: "100vh",
        opacity: "0.8",
      })
    }
  }, [currentevent])

  const avatarInfo =
    avatardict && !Array.isArray(avatardict)
      ? avatardict
      : {}

  const mergedCharinfo = {
    ...avatarInfo,
    ...(currentevent.charinfo || {}),
  }
  
  const mergedCharlist =
    (currentevent.character && currentevent.character.length > 0)
      ? currentevent.character
      : Object.keys(mergedCharinfo)

  const wikipediaUrl = museumItem?.wikipediaUrl || collectionMeta?.wikipediaUrl
  const artifact = currentevent.artifact

  if (!eventlist?.length) {
    return (
      <div className="Events museum-events-loading" style={{ minHeight: '50vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Spin size="large" tip="Loading…" />
      </div>
    )
  }

  const headerBlock = currentevent.event && (
    <div
      className={isMuseum ? 'museum-events-header-row' : ''}
      style={isMuseum ? undefined : {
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

      {artifact?.piclink && (
        <div className='black-bubble' style={{ flex: 1.0, margin: 0, padding: 12, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <div style={{ borderRadius: 40, overflow: 'hidden', width: '100%', aspectRatio: '16/9' }}>
            <img
              src={artifact.piclink}
              alt={artifact.name || 'Museum object'}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                display: 'block',
              }}
            />
          </div>
        </div>
      )}
    </div>
  )

  const dialogueEl = (
    <Dialogue
      currenteventindex={eventlist?.[0] ?? 0}
      dialist={currentdialogue}
      maincharacter={maincharacter}
      voicelink={currentevent.voicelink}
      charinfo={mergedCharinfo}
      charlist={mergedCharlist}
      storyname={storyname}
      agentname={state?.agentname}
      layoutVariant={isMuseum ? 'museum' : 'default'}
      quickQuestions={currentevent.quickQuestions || []}
    />
  )

  if (isMuseum) {
    return (
      <div className="Events museum-events">
        <div style={sectionStyle} className="museum-events-bg">
          <div className="museum-events-shell">
            {headerBlock}
            <div className="museum-events-main">
              <div className="museum-events-chat-wrap">
                <div className="Event-dia-place museum-dia-place">
                  {dialogueEl}
                </div>
              </div>
              <aside className="museum-events-aside" aria-label="Object details">
                <div className="museum-aside-card">
                  <Title level={5} className="museum-aside-title">On display</Title>
                  {artifact?.name && (
                    <p className="museum-aside-fact"><strong>Name</strong><br />{artifact.name}</p>
                  )}
                  {artifact?.date && (
                    <p className="museum-aside-fact"><strong>Date</strong><br />{artifact.date}</p>
                  )}
                  {artifact?.origin && (
                    <p className="museum-aside-fact"><strong>Origin</strong><br />{artifact.origin}</p>
                  )}
                  {artifact?.material && (
                    <p className="museum-aside-fact"><strong>Material</strong><br />{artifact.material}</p>
                  )}
                  {currentevent.location && (
                    <p className="museum-aside-fact"><strong>Gallery</strong><br />{currentevent.location}</p>
                  )}
                  {wikipediaUrl && (
                    <p className="museum-aside-more">
                      <a href={wikipediaUrl} target="_blank" rel="noopener noreferrer" className="museum-wikipedia-link">
                        Read more on Wikipedia
                      </a>
                    </p>
                  )}
                </div>
              </aside>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="Events">
      <div style={sectionStyle}>
        {headerBlock}
        <div className='Event-dia-place'>
          {dialogueEl}
        </div>
      </div>
    </div >
  )
}
