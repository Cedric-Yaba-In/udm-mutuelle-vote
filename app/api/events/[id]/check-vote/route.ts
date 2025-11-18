import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { searchParams } = new URL(request.url)
    const deviceId = searchParams.get('deviceId')

    if (!deviceId) {
      return NextResponse.json(
        { error: 'deviceId manquant' },
        { status: 400 }
      )
    }

    const vote = await prisma.vote.findUnique({
      where: {
        eventId_deviceId: {
          eventId: params.id,
          deviceId
        }
      }
    })

    if (vote) {
      return NextResponse.json({
        hasVoted: true,
        candidateId: vote.candidateId,
        votedAt: vote.createdAt
      })
    }

    return NextResponse.json({
      hasVoted: false
    })
  } catch (error) {
    console.error('Erreur lors de la vérification du vote:', error)
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    )
  }
}