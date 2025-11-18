'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Image from 'next/image'
import CandidateCard from '@/components/CandidateCard'
import { getDeviceId } from '@/lib/device'

interface Candidate {
  id: string
  name: string
  bio: string | null
  imageUrl: string | null
  _count: { votes: number }
}

interface Event {
  id: string
  title: string
  description: string | null
  banner: string | null
  status: string
  startDate: string | null
  endDate: string | null
  candidates: Candidate[]
  totalVotes: number
}

interface VoteCheck {
  hasVoted: boolean
  candidateId?: string
  votedAt?: string
}

export default function EventPage() {
  const params = useParams()
  const eventId = params.eventId as string
  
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
  }, [eventId, deviceId])

  const handleVoteSuccess = (candidateId: string) => {
    setVoteCheck({ hasVoted: true, candidateId })
    // Recharger les données de l'événement pour mettre à jour les compteurs
    if (deviceId) {
      fetch(`/api/events/${eventId}`)
        .then(res => res.json())
        .then(data => setEvent(data))
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-300 rounded w-1/2 mb-4"></div>
          <div className="h-64 bg-gray-300 rounded mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-96 bg-gray-300 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (!event) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <h1 className="text-2xl font-bold text-gray-900">Événement non trouvé</h1>
      </div>
    )
  }

  const statusLabels = {
    UPCOMING: 'À venir',
    ONGOING: 'En cours',
    FINISHED: 'Terminé'
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* En-tête de l'événement */}
      <div className="mb-8">
        {event.banner && (
          <div className="relative h-64 w-full mb-6 rounded-lg overflow-hidden">
            <Image
              src={event.banner}
              alt={event.title}
              fill
              className="object-cover"
            />
          </div>
        )}
        
        <h1 className="text-4xl font-bold text-gray-900 mb-4">{event.title}</h1>
        
        <div className="flex items-center gap-4 mb-4">
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${
            event.status === 'ONGOING' ? 'bg-green-100 text-green-800' :
            event.status === 'UPCOMING' ? 'bg-blue-100 text-blue-800' :
            'bg-gray-100 text-gray-800'
          }`}>
            {statusLabels[event.status as keyof typeof statusLabels]}
          </span>
          <span className="text-gray-600">
            {event.totalVotes} vote{event.totalVotes !== 1 ? 's' : ''} au total
          </span>
        </div>
        
        {event.description && (
          <p className="text-gray-700 text-lg leading-relaxed mb-6">
            {event.description}
          </p>
        )}
      </div>

      {/* Bannière si déjà voté */}
      {voteCheck?.hasVoted && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <p className="text-blue-800 font-medium">
            ✓ Vous avez déjà voté dans cet événement
          </p>
        </div>
      )}

      {/* Liste des candidats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {event.candidates.map((candidate) => (
          <CandidateCard
            key={candidate.id}
            candidate={candidate}
            eventId={eventId}
            totalVotes={event.totalVotes}
            hasVoted={voteCheck?.hasVoted || false}
            votedForThis={voteCheck?.candidateId === candidate.id}
            deviceId={deviceId}
            onVoteSuccess={handleVoteSuccess}
          />
        ))}
      </div>

      {event.candidates.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">
            Aucun candidat pour cet événement.
          </p>
        </div>
      )}
    </div>
  )
}