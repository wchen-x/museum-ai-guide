import React from 'react'
import { Typography } from 'antd'
import logo from '../image/0.png' 
import limitation from '../image/limitation.png' 
import target from '../image/target.jpg' 
import { Col, Row } from 'antd';

const { Title } = Typography

export default function About() {
  return (
    <div className="Homepage">
        <div>
            <img src={logo} alt="logo" className='App-logo' style={{height: '18vmin'}}/>
        </div>
        <Title className="Homepage-title" style={{fontSize:'30px'}}>About NarrativePlay</Title>
        <Row>
            <Col span={4}></Col>
            <Col span={16} className='normal-text white-background-box'>
                <Title className="Homepage-title" style={{fontSize:'25px'}}> <img src={target} alt="logo" className='App-icon1'/> Project Aims</Title>
                <p className='normal-text'>
                    In this demo, we introduce NarrativePlay, 
                    a novel system that allows users to role-play a fictional character and interact with other characters
                    in narratives such as novels in an immersive environment. 
                    <br />
                    We leverage Large Language Models (LLMs) to generate human-like responses, 
                    guided by personality traits extracted from narratives. 
                    <br />
                    The system incorporates auto-generated visual display of narrative settings, 
                    character portraits, and character speech, greatly enhancing user experience. 
                </p>
            </Col>
            <Col span={4}></Col>
        </Row>    
        
        <Row>
            <Col span={4}></Col>
            <Col span={16} className='normal-text white-background-box'>
                <Title className="Homepage-title" style={{fontSize:'25px'}}> <img src={limitation} alt="logo" className='App-icon1'/> Limitations</Title>
                <p className='normal-text'>
                    <ul>
                        <li>
                            The prolonged <b>waiting time</b> for the API adversely affects real-time generation, 
                            slowing narrative progression and potentially impairing user experience. 
                            Connection errors can also occur, leading to failed responses. 
                            This is especially true for FakeYou, a free API, which can have waiting times extending to hours during peak usage."
                        </li>
                        <li>
                            <b>Controlling the quality</b> of API-generated content, such as GPT's duplicate events or FakeYou's empty files, is challenging. 
                            We've implemented strategies to filter and retry erroneous outputs, significantly improving results but not guaranteeing complete accuracy.
                        </li>
                    </ul>
                </p>
            </Col>
            <Col span={4}></Col>
        </Row>   
    </div>
  )
}
