import React from 'react'
import { Link } from 'react-router-dom'
import { Typography } from 'antd'
import logo from '../image/0.png' 
import click from '../image/click.jpg' 

const { Title } = Typography

export default function Homepage() {
  return (
    <div className="Homepage">
      <div>
        <img src={logo} alt="logo" className='App-logo '/>
      </div>
      <Title className="Homepage-title">Welcome to the NarrativePlay!</Title>

      <div className="App-link">
      <img src={click} alt="logo" className='App-icon1'/> 
      Try Our Demo:
      </div>

      <div>
        <Link to="/story/charlie-and-chocolate-factory/load" className="App-link" style={{fontSize: '18px'}} >
              Charlie and the Chocolate Factory
          </Link>
      </div>

      <div>
        <Link to="/story/alices-adventures-in-wonderland/load" className="App-link" style={{fontSize: '18px'}} >
          Alice's Adventures in Wonderland
        </Link>
      </div>

      <div>
        <Link to="/story/museum-experience/browse" className="App-link" style={{ fontSize: '18px' }} >
          Museum experience
        </Link>
      </div>
    </div>
  )
}
