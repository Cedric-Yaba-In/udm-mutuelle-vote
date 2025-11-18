import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import EventCard from '@/components/EventCard'

export default async function HomePage() {
  const events = await prisma.event.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      _count: {
        select: { votes: true }
      }
    }
  })

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          UDM Mutuelle Vote
        </h1>
        <p className="text-xl text-gray-600">
          Participez aux votes des événements
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {events.map((event) => (
          <EventCard 
            key={event.id} 
            event={event} 
            voteCount={event._count.votes}
          />
        ))}
      </div>

      {events.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">
            Aucun événement disponible pour le moment.
          </p>
        </div>
      )}
    </div>
  )
}