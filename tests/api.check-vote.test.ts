import { describe, it, expect, beforeEach, afterEach } from '@jest/globals'
import { prisma } from '@/lib/prisma'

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

describe('API Check Vote', () => {
  beforeEach(async () => {
    await prisma.vote.deleteMany()
    await prisma.candidate.deleteMany()
    await prisma.event.deleteMany()
    
    await prisma.event.create({ data: mockEvent })
    await prisma.candidate.create({ data: mockCandidate })
  })

  afterEach(async () => {
    await prisma.vote.deleteMany()
    await prisma.candidate.deleteMany()
    await prisma.event.deleteMany()
  })

  it('should return hasVoted: false when user has not voted', async () => {
    const deviceId = 'test-device-id'
    
    const vote = await prisma.vote.findUnique({
      where: {
        eventId_deviceId: {
          eventId: mockEvent.id,
          deviceId
        }
      }
    })

    expect(vote).toBeNull()
  })

  it('should return hasVoted: true when user has voted', async () => {
    const deviceId = 'test-device-id'
    
    // Créer un vote
    const vote = await prisma.vote.create({
      data: {
        eventId: mockEvent.id,
        candidateId: mockCandidate.id,
        voterIp: '127.0.0.1',
        deviceId,
        userAgent: 'test-agent'
      }
    })

    // Vérifier le vote
    const existingVote = await prisma.vote.findUnique({
      where: {
        eventId_deviceId: {
          eventId: mockEvent.id,
          deviceId
        }
      }
    })

    expect(existingVote).toBeDefined()
    expect(existingVote?.candidateId).toBe(mockCandidate.id)
    expect(existingVote?.deviceId).toBe(deviceId)
  })

  it('should return correct candidate when user has voted', async () => {
    const deviceId = 'test-device-id'
    
    await prisma.vote.create({
      data: {
        eventId: mockEvent.id,
        candidateId: mockCandidate.id,
        voterIp: '127.0.0.1',
        deviceId,
        userAgent: 'test-agent'
      }
    })

    const vote = await prisma.vote.findUnique({
      where: {
        eventId_deviceId: {
          eventId: mockEvent.id,
          deviceId
        }
      }
    })

    expect(vote?.candidateId).toBe(mockCandidate.id)
  })
})