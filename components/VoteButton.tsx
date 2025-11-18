'use client'

import { useState } from 'react'

interface VoteButtonProps {
  eventId: string
  candidateId: string
  deviceId: string
  disabled: boolean
  onSuccess: () => void
}

export default function VoteButton({
  eventId,
  candidateId,
  deviceId,
  disabled,
  onSuccess
}: VoteButtonProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleVote = async () => {
    if (!deviceId) {
      setError('Erreur technique, veuillez recharger la page')
      return
    }

    setLoading(true)
    setError('')

    try {
      const response = await fetch('/api/vote', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          eventId,
          candidateId,
          deviceId
        })
      })

      const data = await response.json()

      if (response.ok) {
        onSuccess()
      } else if (response.status === 409) {
        setError('Vous avez déjà voté pour cet événement')
      } else {
        setError(data.error || 'Erreur lors du vote')
      }
    } catch (error) {
      setError('Erreur de connexion')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <button
        onClick={handleVote}
        disabled={disabled || loading}
        data-testid="vote-button"
        className={`w-full py-2 px-4 rounded-lg font-medium transition-colors ${
          disabled
            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
            : loading
            ? 'bg-blue-400 text-white cursor-wait'
            : 'bg-blue-600 text-white hover:bg-blue-700'
        }`}
      >
        {loading ? 'Vote en cours...' : disabled ? 'Déjà voté' : 'Voter'}
      </button>
      
      {error && (
        <p className="text-red-600 text-sm mt-2">{error}</p>
      )}
    </div>
  )
}