export type TrackId = 'ai-biz' | 'platform' | 'methodology' | 'personal'

export type PcViewMode = 'graph' | 'list' | 'resume'
export type MobileTabId = 'home' | 'map' | 'projects' | 'resume'

export interface TrackMeta {
  id: TrackId
  name: string
  shortName: string
  description: string
  color: string
  listColor: string
  softBg: string
}

export interface ProjectMetric {
  value: string
  label: string
  source: string
  note?: string
}

export interface ProjectDecision {
  title: string
  context: string
  choice: string
  impact: string
}

export interface ProjectTimelineItem {
  date: string
  event: string
}

export interface ProjectItem {
  id: string
  name: string
  shortName: string
  track: TrackId
  flagshipRank?: 1 | 2 | 3 | 4 | 5 | 6
  isLive?: boolean
  liveStatus?: string
  period: string
  startYm: string // YYYY-MM
  endYm: string   // YYYY-MM or 'present'
  role: string
  tagline: string
  heroMetric: ProjectMetric
  metrics: ProjectMetric[]
  background: string[]
  architecture: string[]
  decisions: ProjectDecision[]
  outcomes: string[]
  tags: string[]
  timeline: ProjectTimelineItem[]
  relatedIds: string[]
  capabilities: string[]
}

export interface CapabilityItem {
  id: string
  name: string
  shortName: string
  level: 1 | 2 | 3 | 4
  levelLabel: string
  description: string
  flagshipIds: string[]
  otherIds: string[]
}

export interface WorkExperience {
  company: string
  department?: string
  period: string
  role: string
  highlights: string[]
}

export interface ProductPrinciple {
  tag: string
  title: string
  detail: string
}

export interface HonorItem {
  date: string
  title: string
  detail: string
}

export interface EvolutionStage {
  id: string
  step: string
  period: string
  title: string
  summary: string
  projectIds: string[]
  milestone: string
}

export interface TickerMilestone {
  date: string
  text: string
  projectId?: string
}

export interface LiveItem {
  projectId: string
  name: string
  status: string
  since: string
  track: TrackId
}

export interface ProfileInfo {
  name: string
  handle: string
  githubUrl: string
  title: string
  shortTitle: string
  company: string
  department: string
  city: string
  education: string
  experienceSummary: string
  workEmail: string
  personalEmail: string
  updatedAt: string
  manifesto: string
  summary: string
  aboutParagraphs: string[]
  topKpis: Array<{
    value: string
    unit: string
    label: string
    source: string
    projectId: string
  }>
  principles: ProductPrinciple[]
  honors: HonorItem[]
  experiences: WorkExperience[]
  liveNow: LiveItem[]
  evolution: EvolutionStage[]
  ticker: TickerMilestone[]
  hotKeywords: string[]
}
