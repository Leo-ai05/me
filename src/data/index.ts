import { PROJECTS } from './projects'
import { TRACKS, TRACK_MAP } from './tracks'
import { CAPABILITIES } from './capabilities'
import { PROFILE } from './profile'
import type { ProjectItem, TrackId } from '../types/portfolio'

export { PROJECTS, TRACKS, TRACK_MAP, CAPABILITIES, PROFILE }

export const PROJECT_MAP: Record<string, ProjectItem> = PROJECTS.reduce(
  (acc, item) => {
    acc[item.id] = item
    return acc
  },
  {} as Record<string, ProjectItem>
)

export const FLAGSHIP_PROJECTS: ProjectItem[] = PROJECTS.filter((p) => p.flagshipRank !== undefined).sort(
  (a, b) => (a.flagshipRank ?? 99) - (b.flagshipRank ?? 99)
)

export function getProjectsByTrack(trackId: TrackId): ProjectItem[] {
  return PROJECTS.filter((p) => p.track === trackId)
}

export function getCapabilityProjectIds(capId: string): Set<string> {
  const cap = CAPABILITIES.find((c) => c.id === capId)
  if (!cap) return new Set()
  return new Set([...cap.flagshipIds, ...cap.otherIds])
}

export interface MonthParallelBucket {
  ym: string
  year: number
  month: number
  isYearStart: boolean
  count: number
  projectIds: string[]
}

function ymToNum(ym: string): number {
  if (ym === 'present') return 2026 * 12 + 12
  const [y, m] = ym.split('-').map(Number)
  return y * 12 + m
}

/**
 * 2022-11 ~ 2026-12 共 50 个月（按各项目起止年月真实计算每月在推进的项目数）
 */
export function buildParallelHistogram(): MonthParallelBucket[] {
  const start = 2022 * 12 + 11 // 2022-11
  const end = 2026 * 12 + 12   // 2026-12
  const buckets: MonthParallelBucket[] = []

  for (let idx = start; idx <= end; idx++) {
    const year = Math.floor((idx - 1) / 12)
    const month = ((idx - 1) % 12) + 1
    const ym = `${year}-${String(month).padStart(2, '0')}`
    const active = PROJECTS.filter((p) => {
      const s = ymToNum(p.startYm)
      const e = ymToNum(p.endYm)
      return idx >= s && idx <= e
    })
    buckets.push({
      ym,
      year,
      month,
      isYearStart: month === 1,
      count: active.length,
      projectIds: active.map((p) => p.id)
    })
  }
  return buckets
}

export const PARALLEL_HISTOGRAM = buildParallelHistogram()
export const MAX_PARALLEL_COUNT = Math.max(...PARALLEL_HISTOGRAM.map((b) => b.count), 1)
export const PEAK_PARALLEL_BUCKET = PARALLEL_HISTOGRAM.reduce((best, cur) =>
  cur.count > best.count ? cur : best
)
