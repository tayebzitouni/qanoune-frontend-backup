import React from 'react'

import { Sending } from '@/api/campaigns.api'
import { Notice, Tone } from '@/components/Lv/ui'

export const CAMPAIGN_STATUS: Record<string, { label: string; tone: Tone }> = {
  draft: { label: 'Brouillon', tone: 'muted' },
  simulated: { label: 'Simulée', tone: 'info' },
  sending: { label: 'Envoi en cours', tone: 'warn' },
  sent: { label: 'Envoyée', tone: 'success' },
  failed: { label: 'Échec', tone: 'danger' },
}

export const RECIPIENT_STATUS: Record<string, { label: string; tone: Tone }> = {
  pending: { label: 'En attente', tone: 'warn' },
  dry_run: { label: 'Simulé', tone: 'info' },
  sent: { label: 'Envoyé', tone: 'success' },
  failed: { label: 'Échec', tone: 'danger' },
  skipped_optout: { label: 'Désabonné (ignoré)', tone: 'muted' },
}

/** What this deployment will do when a campaign is run, said plainly. */
export const SendingBanner = ({ sending }: { sending?: Sending }) => {
  if (!sending) return null
  return sending.allowed ? (
    <Notice tone='warn'>
      <strong>Envoi réel activé.</strong> Lancer une campagne enverra de vrais
      e-mails aux destinataires.
    </Notice>
  ) : (
    <Notice tone='info'>
      <strong>Mode simulation.</strong> Aucun e-mail réel n’est envoyé depuis
      cet environnement : lancer une campagne enregistre qui la recevrait, sans
      rien envoyer. ({sending.reason})
    </Notice>
  )
}
