import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const event = await prisma.event.findUnique({
      where: { id: params.id },
      include: {
        candidates: {
          include: {
            _count: {
              select: { votes: true }
            }
          },
          orderBy: { order: 'asc' }
        }
      }
    })

    if (!event) {
      return NextResponse.json(
        { error: 'Événement non trouvé' },
        { status: 404 }
      )
    }

    // Calculer le total des votes pour cet événement
    const totalVotes = await prisma.vote.count({
      where: { eventId: params.id }
    })

    return NextResponse.json({
      ...event,
      totalVotes
    })
  } catch (error) {
    console.error('Erreur lors de la récupération de l\'événement:', error)
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    )
  }
}