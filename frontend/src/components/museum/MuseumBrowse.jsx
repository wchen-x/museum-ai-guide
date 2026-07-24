import React, { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Typography, Card, Row, Col, Spin, Alert, Button, Space } from 'antd'
import { ArrowRightOutlined, HomeOutlined, ReloadOutlined } from '@ant-design/icons'

const { Title, Paragraph, Text } = Typography

export default function MuseumBrowse ({ storyname: storynameProp }) {
  const { storyname: routeStoryname } = useParams()
  const storyname = storynameProp || routeStoryname || 'museum-experience'
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [collections, setCollections] = useState(null)

  useEffect(() => {
    setLoading(true)
    setError(null)

    fetch(`/story/${storyname}/collections.json`)
      .then((response) => {
        if (!response.ok) {
          throw new Error('Failed to load collection list')
        }

        return response.json()
      })
      .then((collectionData) => {
        setCollections(collectionData)
      })
      .catch((loadError) => {
        console.error(loadError)
        setError(
          'We could not load the collection. Check your connection and try again.'
        )
      })
      .finally(() => {
        setLoading(false)
      })
  }, [storyname])

  const selectItem = (item) => {
    navigate(`/artifacts/${item.id}`)
  }

  if (loading) {
    return (
      <div className="museum-browse museum-browse--center">
        <Spin size="large" tip="Loading collection…" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="museum-browse museum-browse--center">
        <Alert
          type="error"
          showIcon
          message="Could not load"
          description={error}
          action={
            <Button size="large" type="primary" icon={<ReloadOutlined />} onClick={() => window.location.reload()}>
              Retry
            </Button>
          }
        />
      </div>
    )
  }

  const items = collections?.items || []

  return (
    <div className="museum-browse">
      <div className="museum-browse-inner">
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <div className="museum-browse-header">
            <Link to="/legacy-home" className="museum-browse-home">
              <HomeOutlined aria-hidden /> Legacy home
            </Link>
            <Title level={2} className="museum-browse-title">
              {collections?.title || 'Collection'}
            </Title>
            <Paragraph className="museum-browse-lead">
              {collections?.description || 'Pick an object to meet its guide and chat.'}
            </Paragraph>
          </div>

          {items.length === 0 && (
            <Alert
              type="info"
              showIcon
              message="No artifacts available"
              description="artifacts will appear here once they have been added."
            />
          )}
          <Row gutter={[20, 20]}>
            {items.map((item) => (
              <Col xs={24} sm={12} lg={12} key={item.id}>
                <Card
                  hoverable
                  className="museum-browse-card"
                  cover={
                    <div className="museum-browse-card-cover">
                      <img
                        src={item.thumbnail}
                        alt={item.title}
                        className="museum-browse-card-img"
                      />
                    </div>
                  }
                  actions={[
                    <Button
                      key="go"
                      type="primary"
                      size="large"
                      className="museum-browse-card-cta"
                      icon={<ArrowRightOutlined />}
                      onClick={() => selectItem(item)}
                      aria-label={`Start visit: ${item.title}`}
                    >
                      Start visit
                    </Button>,
                  ]}
                >
                  <Card.Meta
                    title={<span className="museum-browse-card-title">{item.title}</span>}
                    description={<Text className="museum-browse-card-sub">{item.subtitle}</Text>}
                  />
                </Card>
              </Col>
            ))}
          </Row>

          <div className="museum-browse-alt">
            <Text type="secondary">Prefer the classic flow?</Text>{' '}
            <Link to={`/story/${storyname}/load`}>Load gallery assets</Link>
            {' · '}
            <Link to={`/story/${storyname}`}>Choose guide on the story screen</Link>
          </div>
        </Space>
      </div>
    </div>
  )
}
