/*
 * Professions that have no competences: a notary or a bailiff is not filtered
 * by speciality, so the Compétence filter is not offered for them. Shared by
 * the Annuaire filter panel and the Home search so both follow the same rule.
 */
const PROFESSIONS_WITHOUT_SKILLS = ['notaire', 'huissier']

export const hasSkillFilter = (speciality?: string): boolean =>
  !PROFESSIONS_WITHOUT_SKILLS.includes((speciality ?? '').toLowerCase())
