import React, { useState, useEffect } from 'react'
import { useLocation, useParams, useNavigate } from 'react-router-dom'
import { Alert, Spin, Button, Row  } from 'antd';
import { loadArtifactVisit } from '../../services/museumData'

export default function InitStory({ storyname: storynameProp }) {
  const { state } = useLocation()
  const { storyname: routeStoryname, artifactId, } = useParams()
  const storyname = storynameProp || routeStoryname || 'museum-experience'
  const navigate = useNavigate()
  const [visitState, setVisitState] = useState(state || null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (state?.elist) {
      setVisitState(state)
      setLoading(false)
      return
    }

    if (!artifactId) {
      const fallback = storyname === 'museum-experience'
        ? `/story/${storyname}/browse`
        : `/story/${storyname}/load`

      navigate(fallback, { replace: true })
      return
    }

    loadArtifactVisit(artifactId, storyname)
      .then(({ visitState: rebuiltState }) => {
        setVisitState(rebuiltState)
      })
      .catch((loadError) => {
        console.error(loadError)
        setError(loadError.message)
      })
      .finally(() => {
        setLoading(false)
      })
  }, [state, artifactId, storyname, navigate])

 const enterGallery = () => {
    if (!visitState) return

    const nextPath = artifactId
      ? `/chat/${artifactId}`
      : `/story/${storyname}/events`

    navigate(nextPath, {
      state: visitState,
    })
  }

  if (loading) {
    return (
      <div className="Cacf">
        <Row justify="center">
          <Spin
            tip="Preparing your visit…"
            size="large"
          />
        </Row>

        <Row justify="center" className="spincontent">
          Initializing…
        </Row>
      </div>
    )
  }

  if (error) {
    return (
      <div className="Cacf">
        <Alert
          type="error"
          showIcon
          message="Could not prepare your visit"
          description={error}
          action={
            <Button
              onClick={() => navigate(`/artifacts/${artifactId}`)}
            >
              Back to artifact
            </Button>
          }
        />
      </div>
    )
  }

  return (
    <div className="Cacf">
      <Button
        shape="round"
        size="large"
        className="initebutton"
        onClick={enterGallery}
        disabled={!visitState}
      >
        Enter gallery
      </Button>
    </div>
  )
}