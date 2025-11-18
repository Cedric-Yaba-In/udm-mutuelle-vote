import Link from 'next/link'
import Image from 'next/image'
import { Event, EventStatus } from '@prisma/client'

interface EventCardProps {
  event: Event
  voteCount: number
}

const statusLabels = {
  UPCOMING: 'À venir',
  ONGOING: 'En cours',
  FINISHED: 'Terminé'
}

const statusColors = {
  UPCOMING: 'bg-blue-100 text-blue-800',
  ONGOING: 'bg-green-100 text-green-800',
  FINISHED: 'bg-gray-100 text-gray-800'
}

export default function EventCard({ event, voteCount }: EventCardProps) {
  return (
    <Link href={`/events/${event.id}`}>
      <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow cursor-pointer" data-testid="event-card">
        {event.banner && (
          <div className="relative h-48 w-full">
            <Image
              src={event.banner}
              alt={event.title}
              fill
              className="object-cover rounded-t-lg"
            />
          </div>
        )}
        
        <div className="p-6">
          <div className="flex justify-between items-start mb-3">
            <h3 className="text-xl font-semibold text-gray-900 line-clamp-2">
              {event.title}
            </h3>
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[event.status]}`}>
              {statusLabels[event.status]}
            </span>
          </div>
          
          {event.description && (
            <p className="text-gray-600 mb-4 line-clamp-3">
              {event.description}
            </p>
          )}
          
          <div className="flex justify-between items-center text-sm text-gray-500">
            <span>{voteCount} vote{voteCount !== 1 ? 's' : ''}</span>
            {event.endDate && (
              <span>
                Fin: {new Date(event.endDate).toLocaleDateString('fr-FR')}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  )
}