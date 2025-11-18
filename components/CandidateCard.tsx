import Link from 'next/link'
import Image from 'next/image'
import VoteButton from './VoteButton'
import ProgressBar from './ProgressBar'

interface Candidate {
  id: string
  name: string
  bio: string | null
  imageUrl: string | null
  _count: { votes: number }
}

interface CandidateCardProps {
  candidate: Candidate
  eventId: string
  totalVotes: number
  hasVoted: boolean
  votedForThis: boolean
  deviceId: string
  onVoteSuccess: (candidateId: string) => void
}

export default function CandidateCard({
  candidate,
  eventId,
  totalVotes,
  hasVoted,
  votedForThis,
  deviceId,
  onVoteSuccess
}: CandidateCardProps) {
  const percentage = totalVotes > 0 ? (candidate._count.votes / totalVotes * 100) : 0

  return (
    <div className={`bg-white rounded-lg shadow-md p-6 ${votedForThis ? 'ring-2 ring-green-500' : ''}`} data-testid="candidate-card">
      <Link href={`/events/${eventId}/candidates/${candidate.id}`}>
        <div className="cursor-pointer">
          {candidate.imageUrl && (
            <div className="relative h-48 w-full mb-4 rounded-lg overflow-hidden">
              <Image
                src={candidate.imageUrl}
                alt={candidate.name}
                fill
                className="object-cover hover:scale-105 transition-transform"
              />
            </div>
          )}
          
          <h3 className="text-xl font-semibold text-gray-900 mb-2" data-testid="candidate-name">
            {candidate.name}
          </h3>
          
          {candidate.bio && (
            <p className="text-gray-600 mb-4 line-clamp-3">
              {candidate.bio}
            </p>
          )}
        </div>
      </Link>
      
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-sm font-medium text-gray-700">
            {candidate._count.votes} vote{candidate._count.votes !== 1 ? 's' : ''}
          </span>
          <span className="text-sm font-medium text-gray-700">
            {percentage.toFixed(2)}%
          </span>
        </div>
        
        <ProgressBar percentage={percentage} />
        
        {votedForThis && (
          <div className="text-green-600 text-sm font-medium">
            ✓ Votre choix
          </div>
        )}
        
        <VoteButton
          eventId={eventId}
          candidateId={candidate.id}
          deviceId={deviceId}
          disabled={hasVoted}
          onSuccess={() => onVoteSuccess(candidate.id)}
        />
      </div>
    </div>
  )
}