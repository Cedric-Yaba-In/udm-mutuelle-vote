import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getClientIp } from '@/lib/getClientIp'
import { rateLimit } from '@/lib/rateLimit'

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request)
    
    // Rate limiting
    if (!rateLimit(ip, 30, 60000)) {
      return NextResponse.json(
        { error: 'Trop de tentatives, veuillez patienter' },
        { status: 429 }
      )
    }

    const body = await request.json()
    const { eventId, candidateId, deviceId } = body

    if (!eventId || !candidateId || !deviceId) {
      return NextResponse.json(
        { error: 'Paramètres manquants' },
        { status: 400 }
      )
    }

    const userAgent = request.headers.get('user-agent') || ''

    // Vérifier si l'événement existe et est actif
    const event = await prisma.event.findUnique({
      where: { id: eventId }
    })

    if (!event) {
      return NextResponse.json(
        { error: 'Événement non trouvé' },
        { status: 404 }
      )
    }

    if (event.status !== 'ONGOING') {
      return NextResponse.json(
        { error: 'Le vote n\'est pas ouvert pour cet événement' },
        { status: 400 }
      )
    }

    // Vérifier si le candidat existe
    const candidate = await prisma.candidate.findUnique({
      where: { id: candidateId }
    })

    if (!candidate || candidate.eventId !== eventId) {
      return NextResponse.json(
        { error: 'Candidat non trouvé' },
        { status: 404 }
      )
    }

    // Vérifier si l'utilisateur a déjà voté (par deviceId)
    const existingVote = await prisma.vote.findUnique({
      where: {
        eventId_deviceId: {
          eventId,
          deviceId
        }
      }
    })

    if (existingVote) {
      return NextResponse.json(
        { 
          alreadyVoted: true, 
          candidateId: existingVote.candidateId 
        },
        { status: 409 }
      )
    }

    // Créer le vote
    const vote = await prisma.vote.create({
      data: {
        eventId,
        candidateId,
        voterIp: ip,
        deviceId,
        userAgent
      }
    })

    // Récupérer les statistiques mises à jour
    const [totalVotes, candidateVotes] = await Promise.all([
      prisma.vote.count({ where: { eventId } }),
      prisma.vote.count({ where: { candidateId } })
    ])

    return NextResponse.json({
      success: true,
      voteId: vote.id,
      totals: {
        totalVotes,
        candidateVotes
      }
    }, { status: 201 })

  } catch (error) {
    console.error('Erreur lors du vote:', error)
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    )
  }
}