/*
 * Professions that have no competences, so the Compétence filter is not offered
 * for them. Since the team's competence file (2026-10-27) lists competences for
 * every profession — notaries and bailiffs included — none is left out; the rule
 * stays so a profession without a list could still be excluded. Shared by the
 * Annuaire filter panel and the Home search so both follow the same rule.
 */
const PROFESSIONS_WITHOUT_SKILLS: string[] = []

export const hasSkillFilter = (speciality?: string): boolean =>
  !PROFESSIONS_WITHOUT_SKILLS.includes((speciality ?? '').toLowerCase())
