import type { TrackMeta, TrackId } from '../types/portfolio'

export const TRACKS: TrackMeta[] = [
  {
    id: 'ai-biz',
    name: 'AI 业务闭环',
    shortName: 'AI 业务',
    description: '把 AI 做成能扛业绩、省人力、有归因的一线业务承接主体',
    color: '#e4572e',
    listColor: '#d8452b',
    softBg: '#fdf0ec'
  },
  {
    id: 'platform',
    name: 'AI 平台与产品体系',
    shortName: 'AI 平台',
    description: '从自研智能客服、AIsaas 中台到伴学与 SCRM 复杂业务底座',
    color: '#0b7a75',
    listColor: '#0b7a75',
    softBg: '#ebf6f5'
  },
  {
    id: 'methodology',
    name: 'AI 产品工程化',
    shortName: '产品工程化',
    description: 'PRD Skill、SDD 交付标准、评审包、FT 超级小组与只读排障 MCP',
    color: '#b98700',
    listColor: '#b98700',
    softBg: '#fbf6e6'
  },
  {
    id: 'personal',
    name: '个人 AI 与 Multi-Agent',
    shortName: '个人 AI',
    description: 'Orca 5-Bot 协作矩阵、飞书追问网关、语音应用与外部增长实践',
    color: '#2b59c3',
    listColor: '#2b59c3',
    softBg: '#edf2fc'
  }
]

export const TRACK_MAP: Record<TrackId, TrackMeta> = TRACKS.reduce(
  (acc, item) => {
    acc[item.id] = item
    return acc
  },
  {} as Record<TrackId, TrackMeta>
)
