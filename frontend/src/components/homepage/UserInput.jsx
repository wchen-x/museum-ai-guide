import React, { useState} from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { Typography , message} from 'antd'
import logo from '../image/0.png' 
import upload from '../image/upload.jpg' 
import music from '../music/night-in-kyoto-avbe-main-version-21302-01-57.mp3'
import { Col, Row, Input, Button, Space, Upload, UploadProps } from 'antd';

const { Title } = Typography


export default function UserInput() {
  const [storyname, setStoryname] = useState('')

  const playmusic = () =>{
    return (
      <div>
          <audio id="audio_player" loop autoPlay="false">
            <source src={music}/>
          </audio>
      </div>
    )
    // <audio src={music} autoPlay />
    //let audio = new Audio(voicelinklist[j]);
    //audio.play()
    }

    const SubmitStoryName = () => {
      let datain = {
        input:storyname,
      }
      axios
        .post('/apilocal/input-narrative-name', datain)//api
        .then(function (response) {
          console.log(response)
          message.info('Received, thank you!')
        })
        .catch(function (error) {
          console.log(error)
        })
    }

    const handleChangeName = (e) => {
      const { value: inputValue } = e.target
      setStoryname(inputValue)
    }

    const props: UploadProps = {
      //name: 'file',
      //action: 'http://localhost:5000/input-narrative-file',
      beforeUpload: (file) => {
        const isTXT = file.type === 'text/plain';
        if (!isTXT) {
          message.error(`${file.name} is not a txt file`);
        }
        const fileSize = file.size/1024/1024 < 5;
        if (!fileSize) {
          message.error(`${file.name} exceed 5MB`);
        }
        return isTXT || Upload.LIST_IGNORE;
      },
      onChange(info) {
        if (info.file.status !== 'uploading') {
          console.log(info.file, info.fileList);
          let formData = new FormData();
          formData.append("file", info.file.originFileObj);
          axios
          .post('/apilocal/input-narrative-file', formData)//api
          .then(function (response) {
            console.log(response)
            message.info('Received, thank you!')
          })
          .catch(function (error) {
            console.log(error)
          })
        }
      },
    };

  return (
    <div className="Homepage">
      <div>
        <img src={logo} alt="logo" className='App-logo'/>
      </div>
      <Title className="Homepage-title">Welcome to the NarrativePlay!</Title>
      <Row>
        <Col span={6}></Col>
        <Col span={12} className='normal-text white-background-box'>
          Due to API costs and security limitations, 
          we're unable to provide this function in our online version. 
          However, you can upload your stories or suggest any stories you'd like to see here, 
          and we'll update with interesting ones in the future!
        </Col>
        <Col span={6}></Col>
      </Row>    

      <Row>
        <Col span={4}></Col>
        <Col span={16} className='normal-text no-wrap'>
          <b>Suggest a narrative: </b> 
          <Space.Compact>
            <Input placeholder='Story Name' onChange={handleChangeName} style={{marginLeft:20}}></Input>
            <Button className='Homepage-button' onClick={SubmitStoryName}>Submit</Button>
          </Space.Compact>
        </Col>
        <Col span={4} className='normal-text'>
        </Col>
      </Row> 

      <Row>
        <Col span={8}></Col>
        <Col span={16} className='normal-text no-wrap'>
          <b>Upload your file: </b> 
          <Upload {...props}>
            <Button ghost className='uploadbutton'>
              <img src={upload} alt="logo" className='App-icon2'/> 
            </Button>
          </Upload>
        </Col>
        <Col span={8}></Col>
      </Row> 

      
      <div>
        {playmusic()}
      </div>
    </div>
  )
}
