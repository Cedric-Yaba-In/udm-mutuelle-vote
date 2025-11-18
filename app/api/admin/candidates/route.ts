import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const eventId = searchParams.get('eventId')

    const where = eventId ? { eventId } : {}

    const candidates = await prisma.candidate.findMany({
      where,
      include: {
        photos: true,
        _count: { select: { votes: true } },
        event: { select: { title: true } }
      },
      orderBy: { order: 'asc' }
    })

    return NextResponse.json(candidates)
  } catch (error) {
    console.error('Erreur lors de la récupération des candidats:', error)
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, bio, imageUrl, eventId, photos, order } = body

    if (!name || !eventId) {
      return NextResponse.json(
        { error: 'Le nom et l\'événement sont requis' },
        { status: 400 }
      )
    }

    // Vérifier que l'événement existe
    const event = await prisma.event.findUnique({
      where: { id: eventId }
    })

    if (!event) {
      return NextResponse.json(
        { error: 'Événement non trouvé' },
        { status: 404 }
      )
    }

    const candidate = await prisma.candidate.create({
      data: {
        name,
        bio,
        imageUrl,
        eventId,
        order: order || 0,
        photos: {
          create: photos?.map((url: string) => ({ url })) || []
        }
      },
      include: {
        photos: true
      }
    })

    return NextResponse.json(candidate, { status: 201 })
  } catch (error) {
    console.error('Erreur lors de la création du candidat:', error)
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    )
  }
}