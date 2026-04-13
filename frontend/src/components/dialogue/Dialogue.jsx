import React, { useState, useEffect,useRef } from 'react'
import { CaretUpOutlined, CaretDownOutlined,SendOutlined,CloseOutlined,SoundTwoTone } from '@ant-design/icons'
import axios from 'axios'
//import testsound from '../audio/4_0_0.wav'
//import Charlie from '../pictures/agent/Charlie-Bucket.png'
//import Georgina from '../pictures/agent/Grandma-Georgina.png'
//import Josephine from '../pictures/agent/Grandma-Josephine.png'
//import George from '../pictures/agent/Grandpa-George.png'
//import Joe from '../pictures/agent/Grandpa-Joe.png'
//import MrBucket from '../pictures/agent/Mr-Bucket.png'
//import MrsBucket from '../pictures/agent/Mrs-Bucket.png'
//import MrWillyWonka from '../pictures/agent/Mr-Willy-Wonka.png'

import { Typography, message, Row, Col, Button, Avatar, Space, Input, Spin, Alert } from 'antd'

const { Text } = Typography
const { TextArea } = Input;

export default function Dialogue({ currenteventindex, dialist, maincharacter, voicelink, charinfo, charlist, storyname, agentname, layoutVariant = 'default', quickQuestions = [],}) {
  const [dianum, setDianum] = useState(dialist.length)
  const [currentdiaindex, setCurrentdiaindex] = useState(0)
  const [currentdia, setCurrentdia] = useState(dialist[0])
  const [startchat, setStartchat] =  useState(0)
  const [chatcha, setChatcha] = useState('')
  //const [freeresponse,setFreeresponse] = useState('')
  //const [freevoice,setFreevoice] = useState()
  const [inputtext, setInputtext] = useState('')
  // 聊天历史记录
  const [chatHistory, setChatHistory] = useState([])
  const chatContainerRef = useRef(null)
  const voicesRef= useRef(null)
  // storing conversationID
  const [conversationId, setConversationId] = useState(null)
  const [isSending, setIsSending] = useState(false)
  const [isStarting, setIsStarting] = useState(false)
  const [systemNotice, setSystemNotice] = useState(null)

  const [ttsEnabled, setTtsEnabled] = useState(true)
  const lastAutoSpokenRef = useRef(-1)

  const othercha = charlist.filter(c => c !== maincharacter)
  const activeAgent = agentname || chatcha

  const chatMode = startchat === 1 || !!agentname
  const defaultAgent = agentname || othercha[0] || "";

//  useEffect(() => {
//  if (typeof voicelink === 'undefined') {
//    setVoice([])
//  } else {
//    setVoice(voicelink)
//  }
//}, [])
  //console.log(voicelink)

  useEffect(() => {
    setCurrentdiaindex(0)
    setCurrentdia(dialist[0])
    setDianum(dialist.length)

    // musuem: jump straight into chat with selected agent
    if (agentname) {
      setStartchat(1)
      setChatcha(agentname)
    }
    else {
      setStartchat(0)
      setChatcha('')
    }

    setConversationId(null)
    setSystemNotice(null)
    //setFreeresponse('')
    //setFreevoice()
    // 初始化聊天历史：将所有对话添加到历史记录
    const initialHistory = dialist.map((dia, index) => ({
      type: 'dialogue',
      speaker: dia.speaker,
      content: dia.content,
      timestamp: new Date(),
      index: index
    }))
    setChatHistory(initialHistory)
  }, [dialist, agentname])

  useEffect(() => {
    setCurrentdia(dialist[currentdiaindex])
    //setFreeresponse('')
    //setFreevoice()
  }, [currentdiaindex, dialist])

  // 自动滚动到底部
  useEffect(() => {
    const el = chatContainerRef.current
    if (!el) return

    requestAnimationFrame(() => {
      el.scrollTop = el.scrollHeight
    })
  }, [chatHistory])

  useEffect(() => {
    if (!activeAgent) return

    setConversationId(null)
    setIsSending(false)
    setIsStarting(true)

    const datain = {
      agent: activeAgent,
      event_index: currenteventindex,
      storyname,
      usercharacter: maincharacter,
    }

    axios
      .post('/apilocal/init-conversation', datain)
      .then((response) => {
        const data = response.data || {}
        if (data.safety_notice || data.warning) {
          setSystemNotice(data.safety_notice || data.warning)
        }
        const aiMessage = {
          type: 'ai',
          speaker: activeAgent,
          content: data.response,
          timestamp: new Date(),
        }
        setChatHistory(prev => [...prev, aiMessage])
        setConversationId(data.conversation_id)
      })
      .catch((err) => {
        const msg = err.response?.data?.error || err.message
        message.error(msg ? String(msg) : 'Could not start the conversation. Try again.')
      })
      .finally(() => setIsStarting(false))
  },[activeAgent, storyname, currenteventindex, maincharacter])

  useEffect(() => {
    if (!("speechSynthesis" in window)) return
    const synth = window.speechSynthesis

    const loadVoices = () => {
      voicesRef.current = synth.getVoices() || []
    }

    loadVoices()
    synth.onvoiceschanged = loadVoices

    return () => {
      synth.onvoiceschanged = null
    }
  }, [])

  const stopSpeak = () => {
    if (!("speechSynthesis" in window)) return
    window.speechSynthesis.cancel()
    window.speechSynthesis.resume?.()
  }

  const speak = (text) => {
    if (!text) return
    if (!("speechSynthesis" in window)) {
      message.warning("Text-to-speech not supported in this browser.")
      return
    }

    const synth = window.speechSynthesis
    synth.cancel()
    synth.resume?.()

    const u = new SpeechSynthesisUtterance(String(text))
    u.rate = 1
    u.pitch = 1
    u.volume = 1

    const voices = voicesRef.current || []
    const v = voices.find((vv) => /en-GB/i.test(vv.lang)) || voices.find((vv) => /en/i.test(vv.lang))
    if (v) u.voice = v

    setTimeout(() => {
      synth.resume?.()
      synth.speak(u)
    }, 50)
  }

  useEffect(() => {
    if (!ttsEnabled) return
    if (!chatHistory.length) return

    const lastIndex = chatHistory.length - 1
    const last = chatHistory[lastIndex]
    if (!last || last.type !== "ai") return
    if (lastAutoSpokenRef.current === lastIndex) return

    lastAutoSpokenRef.current = lastIndex
    speak(last.content)
  }, [chatHistory, ttsEnabled])

  //console.log(dialist)
  //console.log(avatardict)
  //var diamaincha = []
  //for (let j = 0; j < dialist.length; j++) {
  //  if (
  //    dialist[j].speaker in avatardict &&
  //    !(diamaincha.includes(dialist[j].speaker)) &&
  //    dialist[j].speaker !== maincharacter
  //  ) {
  //    diamaincha.push(dialist[j].speaker)
  //  }
  //}
  //console.log( diamaincha)
  //console.log(charlink[charlist.indexOf( diamaincha[0])])

  //console.log(othercha)

  //console.log(avatardict)
  const matchavatar = (name, speaker,player) => {
      if (name in charinfo){
      if ( startchat === 0 && name === speaker) {
        return (
          <div>
            <Avatar
              src={charinfo[name]['piclink']}
              size={48}
              className="Dialogue-avatar-speaker"
            />
          </div>
        )
      } else if (startchat === 0 && !(name === speaker)){
        return (
          <div>
            <Avatar
              src={charinfo[name]['piclink']}
              size={48}
              className="Dialogue-avatar-else"
            />
          </div>
        )
      }
      else if (startchat === 1 && chatcha===''&&!(name===player)){
        return (
          <div>
            <Avatar
              src={charinfo[name]['piclink']}
              size={48}
              onClick={agentname ? undefined : () => setChatcha(name)}
              className="Dialogue-avatar-else"
            />
          </div>
        )
      }else if (startchat === 1 && chatcha===''&& name===player){
        return (
          <div>
            <Avatar
              src={charinfo[name]['piclink']}
              size={48}
              className="Dialogue-avatar-else"
            />
          </div>
        )
      }
      else if (startchat === 1 && chatcha === name){
        return (
          <div>
            <Avatar
              src={charinfo[name]['piclink']}
              size={48}
              className="Dialogue-avatar-speaker"
            />
          </div>
        )
      }else if (startchat === 1 && !(chatcha === name) && !(chatcha === '') && !(name===player)){
        return (
          <div>
            <Avatar
              src={charinfo[name]['piclink']}
              size={48}
              onClick={agentname ? undefined : () => (setChatcha(name))} 
              className="Dialogue-avatar-else"
            />
          </div>
        )
    }else if (startchat === 1 && !(chatcha === name) && !(chatcha === '') && name===player){
      return (
        <div>
          <Avatar
            src={charinfo[name]['piclink']}
            size={48}
            className="Dialogue-avatar-else"
          />
        </div>
      )
  }
  }
}

  //console.log(chatcha)
  //console.log(freeresponse)

  const chatstart = () =>{
    setStartchat(1)
    if (!agentname) {
      if (!defaultAgent) {
        message.warning("No character available to chat with.")
        return
      }
      setChatcha(defaultAgent)
    }
  }

  const handleNextDia = () => {
    const atLastSlide = currentdiaindex >= dianum - 1
    if (atLastSlide) {
      message.info("Let's chat")
      setStartchat(1)
      if (!agentname) {
        if (!defaultAgent) {
          message.warning("No character available to chat with.")
          return
        }
        setChatcha(defaultAgent)
      }
      return
    } 
    setCurrentdia(dialist[currentdiaindex + 1])
    setCurrentdiaindex(currentdiaindex + 1)
    if (!agentname) setChatcha('')
    setStartchat(0)
  }

  const previousDia = () => {
    if (currentdiaindex === 0) {
      message.info('Now is the first.')
    } else {
      setCurrentdia(dialist[currentdiaindex - 1])
      setCurrentdiaindex(currentdiaindex - 1)
      setStartchat(0)
      if (!agentname) setChatcha('')
    }
  }

  // 渲染聊天历史记录
  const renderChatHistory = () => {
    return chatHistory.map((item, index) => {
      const isRight = item.speaker === maincharacter || item.type === "user"
      const bubbleClass = isRight ? "Dialogue-bubble-border-right" : "Dialogue-bubble-border-left"
      const canSpeak = item.type === "dialogue" || item.type === "ai"
      return (
        <div key={`${item.type}-${index}`} style={{ marginBottom: "15px" }} className={bubbleClass}>
            <p className="Dialogue-speaker-content">
              {item.speaker}:{'\u00A0\u00A0\u00A0'}

              {canSpeak && (
              <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                <SoundTwoTone
                  twoToneColor="#282c34"
                  style={{ cursor: "pointer" }}
                  onMouseDown={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                    setTtsEnabled(true)
                    speak(String(item.content || ""))
                  }}
                />
                <CloseOutlined
                  style={{ cursor: "pointer" }}
                  onMouseDown={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                    stopSpeak()
                  }}
                />
              </span>
            )}
          </p>

          <p className="Dialogue-content">{item.content}</p>
        </div>
      )
    })
  }

  //console.log(voicelink)
    //  var audio = new Audio(voicelinklist[j]);
  //  audio.play()

  //function AudioPlayer({ src }) {
  //  const audioRef = useRef();
  //  return (
  //    <div>
  //      <audio
  //        controls = "controls"
  //        preload = "auto"
  //        autobuffer = "true"
  //        style = {{display: "none"}}
  //        ref = {audioRef}
  //      >
  //       <source src={src} />
  //      </audio> 
  //      <button onClick = {() => audioRef.current.play()}>Play</button>
  //    </div>
  //  );
  //}


  const playaudio = (voicelinklist) =>{
    if (!voicelinklist || voicelinklist.length === 0) return null
    return <audio src={voicelinklist[0]} autoPlay />
  }
  //  voicelinklist?.map(audio => <AudioPlayer src={audio} autoPlay />);
    //return(<div>
    //voicelinklist.map(audio => <AudioPlayer src={audio} />);
    //</div>)
    //for (let j = 0; j < voicelinklist?.length; j++) {
      //if (voicelinklist?.length>0){
    //return (
      //<div>
        //<audio src={voicelinklist[0]} autoPlay />
      //</div>
    //)
    //}
  //}
  //}

  //function playaudiolist(audiolist) {
    //if (audiolist?.length>0){
    //let e = document.createElement("audio");
    //let nowIndex = 0;
    //e.addEventListener("ended", () => {
      //if (nowIndex < audiolist.length - 1) {
        //nowIndex++;
        //e.src = audiolist[nowIndex];
      //} else if (nowIndex === audiolist.length - 1) {
        //e.pause()
      //}
    //});
    //e.src = audiolist[nowIndex];
    //e.autoplay = "autoplay";
    //document.body.appendChild(e);
  //}
  //}




//{playaudio(voicelink[currentdiaindex])}
  const contentBubble = (speaker, maincharacter, content = null) => {
    const displayContent = content || currentdia?.content
    const displaySpeaker = speaker || currentdia?.speaker
    
    if (startchat===0 && displaySpeaker === maincharacter) {
      return (
        <div className="Dialogue-bubble-border-right">
          <p className="Dialogue-speaker-content">{displaySpeaker}:{'\u00A0\u00A0\u00A0'}
            <SoundTwoTone
              twoToneColor="#282c34"
              style={{ cursor: "pointer" }}
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                speak(displayContent)
              }}
            />
            </p>
          <p className="Dialogue-content">{displayContent}</p>
          {!content && playaudio(voicelink?.[currentdiaindex])}
        </div>
      )
    } else if (startchat===0 && !(displaySpeaker === maincharacter)){
      return (
        <div className="Dialogue-bubble-border-left">
          <p className="Dialogue-speaker-content">{displaySpeaker}:{'\u00A0\u00A0\u00A0'}
            <SoundTwoTone
              twoToneColor="#282c34"
              style={{ cursor: "pointer" }}
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                speak(displayContent)
              }}
            />
          </p>
          <p className="Dialogue-content">{displayContent}</p>
          {!content && playaudio(voicelink?.[currentdiaindex])}
        </div>
      )
    }
    // 如果是在聊天模式下，也显示历史对话
    if (startchat === 1) {
      if (displaySpeaker === maincharacter) {
        return (
          <div className="Dialogue-bubble-border-right">
            <p className="Dialogue-speaker-content">{displaySpeaker}:</p>
            <p className="Dialogue-content">{displayContent}</p>
          </div>
        )
      } else {
        return (
          <div className="Dialogue-bubble-border-left">
            <p className="Dialogue-speaker-content">{displaySpeaker}:</p>
            <p className="Dialogue-content">{displayContent}</p>
          </div>
        )
      }
    }
  }

  //{playaudiolist(freevoice)}
  //const responseBubble = (speaker,response) => {
    //if (response!==''){
      //if (speaker === maincharacter) {
        //return (
          //<div className="Dialogue-bubble-border-right">
            //<p className="Dialogue-speaker-content">{speaker}:{'\u00A0\u00A0\u00A0'}<SoundTwoTone twoToneColor="#282c34" /></p>
            //<p className="Dialogue-content">{response}</p>
          //</div>
        //)
      //} else if (!(speaker === maincharacter)){
        //return (
          //<div className="Dialogue-bubble-border-left">
            //<p className="Dialogue-speaker-content">{speaker}:{'\u00A0\u00A0\u00A0'}<SoundTwoTone twoToneColor="#282c34" /></p>
            //<p className="Dialogue-content">{response}</p>
          //</div>
        //)
      //}
    //} 
  //}

const handleChange = (e) => {
  const { value: inputValue } = e.target
  setInputtext(inputValue)
}

 const sentinput =() => {
  if (isSending || isStarting) return

   // 保存输入文本
  const messageText = inputtext.trim()

  if (!messageText) return

  // guard for must have character selected
  if (!activeAgent){
    message.warning("Please choose a character first.")
    return
  }
  // guard for must have conversationId
  if (!conversationId) {
    message.error("Conversation not started yet. Click a character first.")
    return  
  }
  
  setIsSending(true)
  setSystemNotice(null)

  // 添加用户消息到历史记录
  const userMessage = {
    type: 'user',
    speaker: maincharacter,
    content: messageText,
    timestamp: new Date()
  }
  setChatHistory(prev => [...prev, userMessage])
  setInputtext('')
  
  let datain = {
    response:messageText,
    conversation_id: conversationId,
  }
  axios
    .post('/apilocal/response', datain)
    .then(function (response) {
      const data = response.data || {}
      if (data.safety_notice || data.warning) {
        setSystemNotice(data.safety_notice || data.warning)
      }
      setConversationId(data.conversation_id || conversationId)
      const aiMessage = {
        type: 'ai',
        speaker: activeAgent,
        content: data.response,
        timestamp: new Date()
      }
      setChatHistory(prev => [...prev, aiMessage])
    })
    .catch(function (error) {
      console.log(error)
      const serverMsg = error.response?.data?.error
      message.error(serverMsg ? String(serverMsg) : 'Request failed. Try again.')
    })
    .finally(() => setIsSending(false))
 }

  const freechat = () =>{
    if (chatMode && activeAgent) {
      return(
        <div className={`Dialogue-input-panel${layoutVariant === 'museum' ? ' Dialogue-input-panel--museum' : ''}`}>
          {systemNotice && (
            <Alert
              type="info"
              showIcon
              closable
              onClose={() => setSystemNotice(null)}
              message="Notice"
              description={systemNotice}
              className="Dialogue-system-notice"
            />
          )}
          <TextArea 
            value={inputtext}
            showCount 
            allowClear={true}
            className="Dialogue-input-area"
            style={{ height: 100, marginBottom: 16 }} 
            onChange={handleChange}
            onPressEnter={(e) => {
              if (e.shiftKey) return
              if (!conversationId) return
              e.preventDefault()
              sentinput()
            }}
            placeholder="Type a question for the guide…"
            disabled={isSending || isStarting}
          />
          {safeQuickQuestions.length > 0 && (
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
              {safeQuickQuestions.map((q) => (
                <Button
                  key={q}
                  size="small"
                  onClick={() => applyQuickQuestion(q)}
                  disabled={isSending || isStarting}
                >
                  {q}
                </Button>
              ))}
            </div>
          )}
          <Row align="middle" gutter={8}>
            <Col flex="auto" />
            <Col>
          <Button 
            onClick={sentinput} 
            shape="round" 
            type="primary"
            size="large"
            className="Dialogue-send-btn"
            disabled={!conversationId || !activeAgent || isSending || isStarting}
            icon= {<SendOutlined rotate={270} />}
            aria-label="Send message"
          />
          </Col>
          </Row>
        </div>
      )
    } 
    return null
  }

  const safeQuickQuestions = Array.isArray(quickQuestions) ? quickQuestions : []

  const applyQuickQuestion = (q) => {
    setInputtext(q)
  }

  const rootClass = layoutVariant === 'museum' ? 'Dialogue-root Dialogue-root--museum' : 'Dialogue-root'

  const chatOverlay = (isStarting || isSending) && (
    <div className="Dialogue-loading-overlay" aria-busy="true" aria-live="polite">
      <Spin size="large" tip={isStarting ? 'Starting conversation…' : 'Sending…'} />
    </div>
  )


  if (dianum !== 0) {
    return (
      <div className={rootClass}>
        <Row >
          <Col span={6} >
           <div className='hide-bubble'>
            <div className='Dialogue-avatar-place'>
            {othercha.map((cha) => (
              <Col key={cha} xs={16} sm={16} lg={16}>
                <Row className="Dialogue-avatar-holder">
                  {matchavatar(cha, currentdia?.speaker,maincharacter)}
                </Row>
                <Space
                  direction="horizontal"
                  style={{
                    width: '100%',
                    justifyContent: 'center',
                    marginTop: 10,
                    textAlign: 'center',
                  }}>
                  <Text className="Dialogue-speaker-name">{cha}</Text>
                </Space>
              </Col>
            ))}
            </div>
          </div>
          </Col>
          <Col span={18}>
            <Row>
              <Col span={18} className="Dialogue-content-holder">
                <div className="Dialogue-chat-wrap">
                  {chatOverlay}
                  <div 
                  ref={chatContainerRef}
                  style={{
                    maxHeight: '60vh',
                    overflowY: 'auto',
                    padding: '20px',
                    paddingBottom: (chatMode && activeAgent) ? 'calc(140px + env(safe-area-inset-bottom, 0px))' : '20px'
                  }}
                >
                  {renderChatHistory()}
                </div>
                {freechat()}
                </div>
              </Col>
              <Col span={6}>
                <Row className="Dialogue-avatar-holder">
                  {matchavatar(maincharacter, currentdia?.speaker,maincharacter)}
                </Row>
                <Space
                  direction="horizontal"
                  style={{
                    width: '100%',
                    justifyContent: 'center',
                    marginTop: 10,
                    textAlign:'center',
                  }}>
                  <Text className="Dialogue-speaker-name" allowClear={{ clearIcon: <CloseOutlined />   }}>{maincharacter}</Text>
                </Space>
                <Row>
                  <Button
                    type="primary"
                    shape="round"
                    className="Dialogue-button Dialogue-nav-btn"
                    onClick={previousDia}>
                    <CaretUpOutlined style={{ fontSize: '15px' }} />
                  </Button>
                </Row>
                <Row className="Dialogue-label">
                  {currentdiaindex + 1} / {dianum}
                </Row>
                <Row>
                  <Button
                    type="primary"
                    shape="round"
                    className="Dialogue-button Dialogue-nav-btn"
                    onClick={handleNextDia}>
                    <CaretDownOutlined style={{ fontSize: '15px' }} />
                  </Button>
                </Row>
              </Col>
            </Row>
          </Col>
        </Row>
      </div>
    )
  } else if (dianum === 0) {
    return (
      <div className={rootClass}>
        <Row>
          <Col span={6}>
          <div className='hide-bubble'>
          <div className='Dialogue-avatar-place'>
            {othercha.map((cha) => (
              <Col key={cha} xs={16} sm={16} lg={16}>
                <Row className="Dialogue-avatar-holder">
                  {matchavatar(cha, currentdia?.speaker,maincharacter)}
                </Row>
                <Space
                  direction="horizontal"
                  style={{
                    width: '100%',
                    justifyContent: 'center',
                    marginTop: 10,
                    textAlign: 'center',
                  }}>
                  <Text className="Dialogue-speaker-name">{cha}</Text>
                </Space>
              </Col>
            ))}
            </div> 
           </div> 
          </Col>
          <Col span={18}>
            <Row>
              <Col span={18} className="Dialogue-content-holder">
                <div className="Dialogue-chat-wrap">
                  {chatOverlay}
                <div 
                  ref={chatContainerRef}
                  style={{
                    height: '60vh',
                    overflowY: 'auto',
                    padding: '20px',
                    boxSizing: 'border-box'
                  }}
                >
                  {startchat === 0 && dianum !== 0 && contentBubble(currentdia?.speaker, maincharacter)}
                  {renderChatHistory()}
                </div>
                {freechat()}
                </div>
              </Col>
              <Col span={6}>
                <Row className="Dialogue-avatar-holder">
                  {matchavatar(maincharacter, 'nobody',maincharacter)}
                </Row>
                <Space
                  direction="horizontal"
                  style={{
                    width: '100%',
                    justifyContent: 'center',
                    marginTop: 10,
                    textAlign:'center',
                  }}>
                  <Text className="Dialogue-speaker-name">{maincharacter}</Text>
                </Space>
                <Row>
                  <Button
                    type="primary"
                    shape="round"
                    className="Dialogue-button Dialogue-nav-btn"
                    onClick={chatstart}>
                    Chat
                  </Button>
                </Row>
              </Col>
            </Row>
          </Col>
        </Row>
      </div>
    )
  }
}
