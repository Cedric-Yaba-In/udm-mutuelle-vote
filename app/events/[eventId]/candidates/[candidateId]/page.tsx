'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import VoteButton from '@/components/VoteButton'
import { getDeviceId } from '@/lib/device'

interface Candidate {
  id: string
  name: string
  bio: string | null
  imageUrl: string | null
  photos: { url: string }[]
  _count: { votes: number }
}

interface Event {
  id: string
  title: string
  totalVotes: number
}

interface VoteCheck {
  hasVoted: boolean
  candidateId?: string
}

export default function CandidatePage() {
  const params = useParams()
  const eventId = params.eventId as string
  const candidateId = params.candidateId as string
  
  const [candidate, setCandidate] = useState<Candidate | null>(null)
  const [event, setEvent] = useState<Event | null>(null)
  const [voteCheck, setVoteCheck] = useState<VoteCheck | null>(null)
  const [loading, setLoading] = useState(true)
  const [deviceId, setDeviceId] = useState('')

  useEffect(() => {
    const id = getDeviceId()
    setDeviceId(id)
  }, [])

  useEffect(() => {
    if (!deviceId) return

    const fetchData = async () => {
      try {
        // Récupérer les détails de l'événement
        const eventRes = await fetch(`/api/events/${eventId}`)
        const eventData = await eventRes.json()
        setEvent(eventData)

        // Trouver le candidat spécifique
        const candidateData = eventData.candidates.find((c: Candidate) => c.id === candidateId)
        setCandidate(candidateData || null)

        // Vérifier si l'utilisateur a déjà voté
        const voteRes = await fetch(`/api/events/${eventId}/check-vote?deviceId=${deviceId}`)
        const voteData = await voteRes.json()
        setVoteCheck(voteData)
      } catch (error) {
        console.error('Erreur lors du chargement:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [eventId, candidateId, deviceId])

  const handleVoteSuccess = () => {
    setVoteCheck({ hasVoted: true, candidateId })
    // Recharger les données pour mettre à jour les compteurs
    if (deviceId) {
      fetch(`/api/events/${eventId}`)
        .then(res => res.json())
        .then(data => {
          setEvent(data)
          const updatedCandidate = data.candidates.find((c: Candidate) => c.id === candidateId)
          setCandidate(updatedCandidate || null)
        })
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-300 rounded w-1/3 mb-4"></div>
          <div className="h-96 bg-gray-300 rounded mb-6"></div>
          <div className="h-4 bg-gray-300 rounded w-full mb-2"></div>
          <div className="h-4 bg-gray-300 rounded w-3/4"></div>
        </div>
      </div>
    )
  }

  if (!candidate || !event) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <h1 className="text-2xl font-bold text-gray-900">Candidat non trouvé</h1>
        <Link href={`/events/${eventId}`} className="text-blue-600 hover:underline mt-4 inline-block">
          Retour à l'événement
        </Link>
      </div>
    )
  }

  const percentage = event.totalVotes > 0 ? (candidate._count.votes / event.totalVotes * 100) : 0
  const votedForThis = voteCheck?.candidateId === candidateId

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Navigation */}
      <nav className="mb-6">
        <Link href={`/events/${eventId}`} className="text-blue-600 hover:underline">
          ← Retour à {event.title}
        </Link>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Images */}
        <div className="space-y-4">
          {candidate.imageUrl && (
            <div className="relative h-96 w-full rounded-lg overflow-hidden">
              <Image
                src={candidate.imageUrl}
                alt={candidate.name}
                fill
                className="object-cover"
              />
            </div>
          )}
          
          {candidate.photos.length > 0 && (
            <div className="grid grid-cols-2 gap-4">
              {candidate.photos.map((photo, index) => (
                <div key={index} className="relative h-48 rounded-lg overflow-hidden">
                  <Image
                    src={photo.url}
                    alt={`${candidate.name} - Photo ${index + 1}`}
                    fill
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Informations */}
        <div className="space-y-6">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              {candidate.name}
            </h1>
            
            <div className="flex items-center gap-4 mb-6">
              <span className="text-2xl font-semibold text-blue-600">
                {candidate._count.votes} vote{candidate._count.votes !== 1 ? 's' : ''}
              </span>
              <span className="text-xl text-gray-600">
                ({percentage.toFixed(2)}%)
              </span>
            </div>
          </div>

          {candidate.bio && (
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">
                Biographie
              </h2>
              <div className="prose prose-gray max-w-none">
                {candidate.bio.split('\n').map((paragraph, index) => (
                  <p key={index} className="text-gray-700 leading-relaxed mb-4">
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>
          )}

          {/* Messages de vote */}
          {votedForThis && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <p className="text-green-800 font-medium">
                ✓ Vous avez déjà voté pour ce candidat
              </p>
            </div>
          )}

          {voteCheck?.hasVoted && !votedForThis && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-blue-800 font-medium">
                Vous avez déjà voté dans cet événement
              </p>
            </div>
          )}

          {/* Bouton de vote */}
          <div className="max-w-xs">
            <VoteButton
              eventId={eventId}
              candidateId={candidateId}
              deviceId={deviceId}
              disabled={voteCheck?.hasVoted || false}
              onSuccess={handleVoteSuccess}
            />
          </div>
        </div>
      </div>
    </div>
  )
}