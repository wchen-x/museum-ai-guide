export async function loadArtifactVisit (
  artifactId,
  storyname = 'museum-experience'
) {
  const [collectionResponse, agentResponse] = await Promise.all([
    fetch(`/story/${storyname}/collections.json`),
    fetch(`/story/${storyname}/agent.json`),
  ])

  if (!collectionResponse.ok) {
    throw new Error('Could not load the artifact collection')
  }

  if (!agentResponse.ok) {
    throw new Error('Could not load the museum guides')
  }

  const [collectionData, agents] = await Promise.all([
    collectionResponse.json(),
    agentResponse.json(),
  ])

  const artifact = collectionData.items?.find(
    (item) => item.id === artifactId
  )

  if (!artifact) {
    throw new Error('Artifact not found')
  }

  return {
    artifact,
    visitState: {
      elist: [artifact.eventIndex],
      maincharacter: 'Visitor',
      avatardict: agents,
      agentname: artifact.agentName,
      museumItem: {
        id: artifact.id,
        title: artifact.title,
        subtitle: artifact.subtitle,
        thumbnail: artifact.thumbnail,
        wikipediaUrl: artifact.wikipediaUrl,
      },
    },
  }
}