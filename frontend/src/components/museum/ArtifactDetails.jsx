import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Alert, Button, Card, Col, Row, Space, Spin, Typography } from 'antd'
import { ArrowLeftOutlined, MessageOutlined, ReloadOutlined } from '@ant-design/icons'

const { Title, Paragraph, Text, Link } = Typography

export default function ArtifactDetails ({ storyname = 'museum-experience' }) {
  const { artifactId } = useParams()
  const navigate = useNavigate()

  const [item, setItem] = useState(null)
  const [agents, setAgents] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    setLoading(true)
    setError(null)

    Promise.all([
      fetch(`/story/${storyname}/collections.json`).then((response) => {
        if (!response.ok) {
          throw new Error('Failed to load artifact collection')
        }

        return response.json()
      }),

      fetch(`/story/${storyname}/agent.json`).then((response) => {
        if (!response.ok) {
          throw new Error('Failed to load museum guides')
        }

        return response.json()
      }),
    ])
      .then(([collectionData, agentData]) => {
        const selectedItem = collectionData.items?.find(
          (artifact) => artifact.id === artifactId
        )

        if (!selectedItem) {
          throw new Error('Artifact not found')
        }

        setItem(selectedItem)
        setAgents(agentData)
        setLoading(false)
      })
      .catch((loadError) => {
        console.error(loadError)
        setError(loadError.message)
        setLoading(false)
      })
  }, [artifactId, storyname])

  const startVisit = () => {
    if (!item || !agents) return

    navigate(`/story/${storyname}/init`, {
      state: {
        elist: [item.eventIndex],
        maincharacter: 'Visitor',
        avatardict: agents,
        agentname: item.agentName,
        museumItem: {
          id: item.id,
          title: item.title,
          subtitle: item.subtitle,
          thumbnail: item.thumbnail,
          wikipediaUrl: item.wikipediaUrl,
        },
      },
    })
  }

  if (loading) {
    return (
      <div className="museum-browse museum-browse--center">
        <Spin size="large" tip="Loading artifact…" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="museum-browse museum-browse--center">
        <Alert
          type="error"
          showIcon
          message="Could not load artifact"
          description={error}
          action={
            <Button
              icon={<ReloadOutlined />}
              onClick={() => window.location.reload()}
            >
              Retry
            </Button>
          }
        />
      </div>
    )
  }

  const guide = agents?.[item.agentName]

  return (
    <main className="museum-browse">
      <div className="museum-browse-inner">
        <Button
          type="text"
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate('/artifacts')}
        >
          Back to collection
        </Button>

        <Row gutter={[32, 32]} align="middle">
          <Col xs={24} md={12}>
            <Card
              cover={
                <img
                  src={item.thumbnail}
                  alt={item.title}
                  className="museum-browse-card-img"
                />
              }
            />
          </Col>

          <Col xs={24} md={12}>
            <Space direction="vertical" size="middle">
              <div>
                <Text type="secondary">Museum artifact</Text>
                <Title level={1}>{item.title}</Title>
                <Paragraph>{item.subtitle}</Paragraph>
              </div>

              <div>
                <Text strong>Your guide</Text>
                <Title level={3}>{item.agentName}</Title>

                {guide?.summary && (
                  <Paragraph>{guide.summary}</Paragraph>
                )}
              </div>

              {item.wikipediaUrl && (
                <Link
                  href={item.wikipediaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Read more about {item.title}
                </Link>
              )}

              <Button
                type="primary"
                size="large"
                icon={<MessageOutlined />}
                onClick={startVisit}
              >
                Meet {item.agentName}
              </Button>
            </Space>
          </Col>
        </Row>
      </div>
    </main>
  )
}