import { AdminAPI, Listing } from './admin.api'

/*
 * E-mail campaigns, opt-outs and the activity log — the team's side only, over
 * the same cookie-authenticated bridge as the rest of the back-office.
 */

export type Segment = {
  key: string
  label: string
  description: string
  accountType: 'CLIENT' | 'PRO'
}

/** Whether a run may really send on this deployment, and why not. */
export type Sending = { allowed: boolean; reason: string }

export type Audience = {
  segment: string
  country?: string
  profession?: string
  plan?: string
}

export type CampaignStatus =
  | 'draft'
  | 'simulated'
  | 'sending'
  | 'sent'
  | 'failed'

export type CampaignRecord = {
  id: string
  name: string
  subject: string
  heading: string
  body: string
  ctaLabel: string | null
  ctaUrl: string | null
  audience: Audience
  extraRecipients: string[] | null
  status: CampaignStatus
  mode: 'dry_run' | 'live' | null
  recipientCount: number
  sentCount: number
  failedCount: number
  skippedCount: number
  startedAt: string | null
  finishedAt: string | null
  createdAt: string
  updatedAt: string
}

export type CampaignInput = {
  name: string
  subject: string
  heading: string
  body: string
  ctaLabel: string
  ctaUrl: string
  audience: Audience
  extraRecipients: string[]
}

export type EmailTemplate = {
  id: string
  name: string
  subject: string
  heading: string
  body: string
  ctaLabel: string | null
  ctaUrl: string | null
  updatedAt: string
}

export type TemplateInput = Pick<
  CampaignInput,
  'name' | 'subject' | 'heading' | 'body' | 'ctaLabel' | 'ctaUrl'
>

export type CampaignDetail = {
  campaign: CampaignRecord
  byStatus: Record<string, number>
  sending: Sending
}

export type RecipientRow = {
  id: string
  email: string
  name: string | null
  status: string
  error: string | null
  processedAt: string | null
}

export type AudiencePreview = {
  total: number
  reachable: number
  optedOut: number
  sample: { name: string | null; email: string; skipped: boolean }[]
}

export type Optout = {
  id: string
  email: string
  source: string
  reason: string | null
  createdAt: string
}

export type AuditEntry = {
  id: string
  actorLabel: string
  action: string
  targetType: string | null
  targetId: string | null
  summary: string
  createdAt: string
}

const CampaignsAPI = {
  segments: () =>
    AdminAPI.get<{ segments: Segment[]; sending: Sending }>(
      'campaigns/segments',
    ),
  list: (params: Record<string, string | number | undefined>) =>
    AdminAPI.get<Listing<CampaignRecord>>('campaigns', params),
  get: (id: string) => AdminAPI.get<CampaignDetail>(`campaigns/${id}`),
  create: (input: CampaignInput) =>
    AdminAPI.post<CampaignRecord>('campaigns', input),
  update: (id: string, input: CampaignInput) =>
    AdminAPI.put<CampaignRecord>(`campaigns/${id}`, input),
  remove: (id: string) => AdminAPI.del(`campaigns/${id}`),
  run: (id: string, live = false) =>
    AdminAPI.post<CampaignDetail>(`campaigns/${id}/run`, { live }),
  recipients: (
    id: string,
    params: Record<string, string | number | undefined>,
  ) =>
    AdminAPI.get<Listing<RecipientRow>>(`campaigns/${id}/recipients`, params),
  audience: (audience: Audience, extraRecipients: string[]) =>
    AdminAPI.post<AudiencePreview>('campaigns/audience', {
      audience,
      extraRecipients,
    }),
  preview: (input: CampaignInput) =>
    AdminAPI.post<{ subject: string; html: string; text: string }>(
      'campaigns/preview',
      input,
    ),
  templates: () => AdminAPI.get<EmailTemplate[]>('campaigns/templates'),
  createTemplate: (input: TemplateInput) =>
    AdminAPI.post<EmailTemplate>('campaigns/templates', input),
  updateTemplate: (id: string, input: TemplateInput) =>
    AdminAPI.put<EmailTemplate>(`campaigns/templates/${id}`, input),
  duplicateTemplate: (id: string) =>
    AdminAPI.post<EmailTemplate>(`campaigns/templates/${id}/duplicate`),
  removeTemplate: (id: string) => AdminAPI.del(`campaigns/templates/${id}`),
  sendTest: (campaign: TemplateInput, to: string) =>
    AdminAPI.post<{ to: string }>('campaigns/test', { campaign, to }),
  optouts: (search?: string) =>
    AdminAPI.get<Listing<Optout>>('campaigns/optouts', { search }),
  addOptout: (email: string, reason?: string) =>
    AdminAPI.post<Optout>('campaigns/optouts', { email, reason }),
  removeOptout: (id: string) => AdminAPI.del(`campaigns/optouts/${id}`),
  audit: (params: Record<string, string | number | undefined>) =>
    AdminAPI.get<Listing<AuditEntry>>('audit', params),
}

export default CampaignsAPI

/** The campaign as the form holds it. */
export const toInput = (campaign: CampaignRecord): CampaignInput => ({
  name: campaign.name,
  subject: campaign.subject,
  heading: campaign.heading,
  body: campaign.body,
  ctaLabel: campaign.ctaLabel ?? '',
  ctaUrl: campaign.ctaUrl ?? '',
  audience: campaign.audience,
  extraRecipients: campaign.extraRecipients ?? [],
})
