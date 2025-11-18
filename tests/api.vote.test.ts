import { describe, it, expect, beforeEach, afterEach } from '@jest/globals'
import { prisma } from '@/lib/prisma'

// Mock des données de test
const mockEvent = {
  id: 'test-event-id',
  title: 'Test Event',
  status: 'ONGOING' as const
}

const mockCandidate = {
  id: 'test-candidate-id',
  name: 'Test Candidate',
  eventId: 'test-event-id'
}

describe('API Vote', () => {
  beforeEach(async () => {
    // Nettoyer la base de données de test
    await prisma.vote.deleteMany()
    await prisma.candidate.deleteMany()
    await prisma.event.deleteMany()
    
    // Créer les données de test
    await prisma.event.create({ data: mockEvent })
    await prisma.candidate.create({ data: mockCandidate })
  })

  afterEach(async () => {
    // Nettoyer après chaque test
    await prisma.vote.deleteMany()
    await prisma.candidate.deleteMany()
    await prisma.event.deleteMany()
  })

  it('should create a vote successfully', async () => {
    const voteData = {
      eventId: mockEvent.id,
      candidateId: mockCandidate.id,
      voterIp: '127.0.0.1',
      deviceId: 'test-device-id',
      userAgent: 'test-agent'
    }

    const vote = await prisma.vote.create({ data: voteData })
    
    expect(vote).toBeDefined()
    expect(vote.eventId).toBe(mockEvent.id)
    expect(vote.candidateId).toBe(mockCandidate.id)
    expect(vote.deviceId).toBe('test-device-id')
  })

  it('should prevent duplicate votes from same device', async () => {
    const voteData = {
      eventId: mockEvent.id,
      candidateId: mockCandidate.id,
      voterIp: '127.0.0.1',
      deviceId: 'test-device-id',
      userAgent: 'test-agent'
    }

    // Premier vote
    await prisma.vote.create({ data: voteData })

    // Tentative de second vote avec même deviceId
    await expect(
      prisma.vote.create({ data: voteData })
    ).rejects.toThrow()
  })

  it('should allow votes from different devices', async () => {
    const voteData1 = {
      eventId: mockEvent.id,
      candidateId: mockCandidate.id,
      voterIp: '127.0.0.1',
      deviceId: 'device-1',
      userAgent: 'test-agent'
    }

    const voteData2 = {
      eventId: mockEvent.id,
      candidateId: mockCandidate.id,
      voterIp: '127.0.0.1',
      deviceId: 'device-2',
      userAgent: 'test-agent'
    }

    const vote1 = await prisma.vote.create({ data: voteData1 })
    const vote2 = await prisma.vote.create({ data: voteData2 })

    expect(vote1).toBeDefined()
    expect(vote2).toBeDefined()
    expect(vote1.deviceId).not.toBe(vote2.deviceId)
  })
})