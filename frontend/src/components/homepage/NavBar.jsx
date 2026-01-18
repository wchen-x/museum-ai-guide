import React from 'react';
import { Layout, Menu } from 'antd';
import { Link } from 'react-router-dom'
import logo from '../image/0.png' 
import UseAudio from '../audio/UseAudio'

const { Header } = Layout;

const NavBar = () => (
  <Layout className="layout">
    <Header style={{ justifyContent: 'space-between'}} className='navbar-background'>
      <Menu theme="dark" mode="horizontal" defaultSelectedKeys={['1']} className='navbar-background' style={{ display: 'block' }}>
        <Menu.Item key="1" className="bar-button">
            <Link to="/">
                <img src={logo} alt="logo" className='navbar-logo '/>
                Home
            </Link>
        </Menu.Item>
        <Menu.Item key="3" className="bar-button">
            <Link to="/about">
                About
            </Link>
        </Menu.Item>
        <Menu.Item key="4" className="bar-button">
            <Link to="/contact">
                Contact us
            </Link>
        </Menu.Item>
        <Menu.Item key="4" className="bar-button" style={{float: 'right' }}>
          <UseAudio url="https://github.com/BLPXSPG/picture/raw/main/Aquarium.mp3" ></UseAudio>
        </Menu.Item>
      </Menu>
    </Header>
  </Layout>
);

export default NavBar;