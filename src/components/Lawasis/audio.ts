import { matchesText } from './text'

/*
 * "Ressources audio": the short episodes the design announces, in French and in
 * Arabic. They are the design's own list, kept as it is; the recordings are not
 * published yet, so a card shows its episode without a working player.
 */

export type AudioResource = {
  slug: string
  series: string
  title: string
  summary: string
  language: string
  duration: string
}

export const AUDIO_RESOURCES: AudioResource[] = [
  {
    slug: 'creer-entreprise-maghreb',
    series: 'Le droit en 15 minutes',
    title: 'Créer son entreprise au Maghreb : ce qu’on ne vous dit pas',
    summary:
      'Un conseiller Qanoune décrypte les erreurs les plus fréquentes des créateurs d’entreprise.',
    language: 'Français',
    duration: '16 min',
  },
  {
    slug: 'droit-famille-arabe',
    series: 'Qanoune bil arabiya',
    title: 'قانون الأسرة: الطلاق والحضانة',
    summary:
      'Épisode en arabe consacré au divorce et à la garde des enfants au Maghreb.',
    language: 'Arabe',
    duration: '22 min',
  },
  {
    slug: 'bail-commercial',
    series: 'Contrats décryptés',
    title: 'Le bail commercial, clause par clause',
    summary:
      'Lecture commentée d’un bail commercial type et des clauses à renégocier.',
    language: 'Français',
    duration: '19 min',
  },
  {
    slug: 'salarie-expatrie',
    series: 'Le droit en 15 minutes',
    title: 'Salarié expatrié : quel droit s’applique ?',
    summary:
      'Contrat, protection sociale et fiscalité entre l’Europe et le Maghreb.',
    language: 'Français',
    duration: '14 min',
  },
]

export const matchesAudio = (audio: AudioResource, query: string): boolean =>
  matchesText(`${audio.title} ${audio.series} ${audio.summary}`, query)
