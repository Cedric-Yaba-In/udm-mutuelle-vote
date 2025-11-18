import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Début du seeding...')

  // Créer un événement d'exemple
  const event = await prisma.event.create({
    data: {
      title: 'Élection du Meilleur Employé 2024',
      description: 'Votez pour le meilleur employé de l\'année 2024. Cette élection permettra de reconnaître l\'excellence et l\'engagement de nos collaborateurs.',
      status: 'ONGOING',
      startDate: new Date('2024-01-01'),
      endDate: new Date('2024-12-31'),
      banner: '/uploads/event-banner-example.jpg'
    }
  })

  console.log(`✅ Événement créé: ${event.title}`)

  // Créer des candidats d'exemple
  const candidates = await Promise.all([
    prisma.candidate.create({
      data: {
        name: 'Marie Dupont',
        bio: 'Marie est une développeuse senior avec 8 ans d\'expérience. Elle excelle dans le développement web moderne et est toujours prête à aider ses collègues. Son expertise technique et son esprit d\'équipe font d\'elle une candidate idéale.',
        imageUrl: '/uploads/candidate-1.jpg',
        eventId: event.id,
        order: 1
      }
    }),
    prisma.candidate.create({
      data: {
        name: 'Jean Martin',
        bio: 'Jean est notre expert en infrastructure et DevOps. Il a révolutionné nos processus de déploiement et a considérablement amélioré la stabilité de nos systèmes. Son approche méthodique et sa vision stratégique sont remarquables.',
        imageUrl: '/uploads/candidate-2.jpg',
        eventId: event.id,
        order: 2
      }
    }),
    prisma.candidate.create({
      data: {
        name: 'Sophie Bernard',
        bio: 'Sophie dirige notre équipe UX/UI avec brio. Elle a transformé l\'expérience utilisateur de nos produits et a formé toute l\'équipe aux meilleures pratiques du design. Sa créativité et son leadership sont inspirants.',
        imageUrl: '/uploads/candidate-3.jpg',
        eventId: event.id,
        order: 3
      }
    })
  ])

  console.log(`✅ ${candidates.length} candidats créés`)

  // Créer un second événement (terminé)
  const pastEvent = await prisma.event.create({
    data: {
      title: 'Innovation Award 2023',
      description: 'Récompense pour le projet le plus innovant de l\'année 2023.',
      status: 'FINISHED',
      startDate: new Date('2023-01-01'),
      endDate: new Date('2023-12-31')
    }
  })

  await prisma.candidate.create({
    data: {
      name: 'Équipe Mobile',
      bio: 'L\'équipe qui a développé notre nouvelle application mobile.',
      eventId: pastEvent.id,
      order: 1
    }
  })

  console.log(`✅ Événement passé créé: ${pastEvent.title}`)

  // Créer quelques votes d'exemple pour le premier événement
  const sampleVotes = [
    { candidateId: candidates[0].id, ip: '192.168.1.1', deviceId: 'device-1' },
    { candidateId: candidates[1].id, ip: '192.168.1.2', deviceId: 'device-2' },
    { candidateId: candidates[0].id, ip: '192.168.1.3', deviceId: 'device-3' },
    { candidateId: candidates[2].id, ip: '192.168.1.4', deviceId: 'device-4' },
    { candidateId: candidates[0].id, ip: '192.168.1.5', deviceId: 'device-5' },
  ]

  for (const vote of sampleVotes) {
    await prisma.vote.create({
      data: {
        eventId: event.id,
        candidateId: vote.candidateId,
        voterIp: vote.ip,
        deviceId: vote.deviceId,
        userAgent: 'Mozilla/5.0 (Example Browser)'
      }
    })
  }

  console.log(`✅ ${sampleVotes.length} votes d'exemple créés`)
  console.log('🎉 Seeding terminé avec succès!')
}

main()
  .catch((e) => {
    console.error('❌ Erreur lors du seeding:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })