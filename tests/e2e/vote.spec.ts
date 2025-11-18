import { test, expect } from '@playwright/test'

test.describe('Système de vote', () => {
  test('Utilisateur peut voir les événements sur la page d\'accueil', async ({ page }) => {
    await page.goto('/')
    
    // Vérifier le titre de la page
    await expect(page.locator('h1')).toContainText('UDM Mutuelle Vote')
    
    // Vérifier qu'il y a au moins un événement
    const eventCards = page.locator('[data-testid="event-card"]')
    await expect(eventCards).toHaveCountGreaterThan(0)
  })

  test('Utilisateur peut naviguer vers un événement et voir les candidats', async ({ page }) => {
    await page.goto('/')
    
    // Cliquer sur le premier événement
    const firstEvent = page.locator('[data-testid="event-card"]').first()
    await firstEvent.click()
    
    // Vérifier qu'on est sur la page de l'événement
    await expect(page.url()).toMatch(/\/events\/[a-zA-Z0-9]+/)
    
    // Vérifier qu'il y a des candidats
    const candidateCards = page.locator('[data-testid="candidate-card"]')
    await expect(candidateCards).toHaveCountGreaterThan(0)
  })

  test('Utilisateur peut voter pour un candidat', async ({ page }) => {
    await page.goto('/')
    
    // Naviguer vers un événement en cours
    const ongoingEvent = page.locator('[data-testid="event-card"]')
      .filter({ hasText: 'En cours' })
      .first()
    await ongoingEvent.click()
    
    // Cliquer sur le bouton voter du premier candidat
    const firstVoteButton = page.locator('[data-testid="vote-button"]').first()
    await firstVoteButton.click()
    
    // Vérifier que le vote a été enregistré
    await expect(page.locator('text=Vous avez déjà voté')).toBeVisible()
    
    // Vérifier que les boutons de vote sont désactivés
    const voteButtons = page.locator('[data-testid="vote-button"]')
    await expect(voteButtons.first()).toBeDisabled()
  })

  test('Utilisateur ne peut pas voter deux fois', async ({ page }) => {
    await page.goto('/')
    
    // Naviguer vers un événement
    const firstEvent = page.locator('[data-testid="event-card"]').first()
    await firstEvent.click()
    
    // Premier vote
    const firstVoteButton = page.locator('[data-testid="vote-button"]').first()
    await firstVoteButton.click()
    
    // Attendre la confirmation
    await expect(page.locator('text=Vous avez déjà voté')).toBeVisible()
    
    // Recharger la page
    await page.reload()
    
    // Vérifier que tous les boutons sont désactivés
    const voteButtons = page.locator('[data-testid="vote-button"]')
    const count = await voteButtons.count()
    
    for (let i = 0; i < count; i++) {
      await expect(voteButtons.nth(i)).toBeDisabled()
    }
  })

  test('Utilisateur peut voir les détails d\'un candidat', async ({ page }) => {
    await page.goto('/')
    
    // Naviguer vers un événement
    const firstEvent = page.locator('[data-testid="event-card"]').first()
    await firstEvent.click()
    
    // Cliquer sur le nom d'un candidat
    const candidateName = page.locator('[data-testid="candidate-name"]').first()
    await candidateName.click()
    
    // Vérifier qu'on est sur la page du candidat
    await expect(page.url()).toMatch(/\/events\/[a-zA-Z0-9]+\/candidates\/[a-zA-Z0-9]+/)
    
    // Vérifier qu'on voit la biographie
    await expect(page.locator('h2:has-text("Biographie")')).toBeVisible()
  })
})

test.describe('Interface Admin', () => {
  test('Admin peut accéder au tableau de bord avec authentification', async ({ page }) => {
    // Tenter d'accéder à l'admin sans auth
    await page.goto('/admin')
    
    // Vérifier qu'on a une demande d'authentification
    await expect(page.locator('text=Authentication required')).toBeVisible()
    
    // TODO: Ajouter l'authentification basique et tester l'accès
  })
})