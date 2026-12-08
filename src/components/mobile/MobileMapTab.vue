<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { avatarUrl } from '../../assets/avatar'
import { PROFILE, TRACKS, PROJECT_MAP, getProjectsByTrack } from '../../data'
import type { TrackId } from '../../types/portfolio'
import { usePortfolioStore } from '../../composables/usePortfolioStore'

const store = usePortfolioStore()
const mode = ref<'canvas' | 'tree'>('canvas')
const focusedTrack = ref<TrackId | null>(null)
const expandedTracks = reactive<Record<TrackId, boolean>>({
  'ai-biz': true,
  platform: true,
  methodology: true,
  personal: true
})

interface MNode {
  id: string
  x: number
  y: number
  r: number
  track?: TrackId
  kind: 'me' | 'hub' | 'flagship' | 'leaf'
  label: string
  badge?: string
  lx: number
  ly: number
  anchor: 'start' | 'middle' | 'end'
}

interface MEdge {
  id: string
  d: string
  track: TrackId
  trunk: boolean
}

// 专门针对竖屏比例重排的纵向 4 轨道星图（节点大半径适配单指点击）
function buildVerticalMap() {
  const nodes: MNode[] = []
  const pos: Record<string, MNode> = {}
  const edges: MEdge[] = []

  const add = (n: MNode) => {
    nodes.push(n)
    pos[n.id] = n
  }

  // 顶中中心节点「朱胜武」
  add({
    id: 'me',
    x: 0,
    y: 0,
    r: 36,
    kind: 'me',
    label: PROFILE.name,
    lx: 0,
    ly: -46,
    anchor: 'middle'
  })

  // 4 条纵向错落轨道（拉宽列间距，节点标签绝不拥挤碰撞）
  const trackRows: Array<{ track: TrackId; hubX: number; hubY: number; side: -1 | 1 }> = [
    { track: 'ai-biz', hubX: -158, hubY: 165, side: -1 },
    { track: 'methodology', hubX: 158, hubY: 165, side: 1 },
    { track: 'platform', hubX: -158, hubY: 575, side: -1 },
    { track: 'personal', hubX: 158, hubY: 575, side: 1 }
  ]

  trackRows.forEach((row) => {
    const tMeta = TRACKS.find((t) => t.id === row.track)!
    const hubId = `hub-${row.track}`
    add({
      id: hubId,
      x: row.hubX,
      y: row.hubY,
      r: 22,
      track: row.track,
      kind: 'hub',
      label: tMeta.shortName,
      lx: 0,
      ly: -31,
      anchor: 'middle'
    })

    edges.push({
      id: `me-${hubId}`,
      d: `M0 0 Q${(row.hubX * 0.5).toFixed(0)} ${(row.hubY * 0.35).toFixed(0)} ${row.hubX} ${row.hubY}`,
      track: row.track,
      trunk: true
    })

    const list = getProjectsByTrack(row.track)
    list.forEach((proj, idx) => {
      const col = idx % 2
      const rowIdx = Math.floor(idx / 2)
      const nx = row.hubX + (col === 0 ? -74 : 74)
      const ny = row.hubY + 80 + rowIdx * 78
      const isFl = Boolean(proj.flagshipRank)
      const r = isFl ? 24 : 16
      add({
        id: proj.id,
        x: nx,
        y: ny,
        r,
        track: row.track,
        kind: isFl ? 'flagship' : 'leaf',
        label: proj.shortName,
        badge: isFl ? `#${proj.flagshipRank}` : undefined,
        lx: 0,
        ly: r + 16,
        anchor: 'middle'
      })
      edges.push({
        id: `${hubId}-${proj.id}`,
        d: `M${row.hubX} ${row.hubY} Q${row.hubX} ${((row.hubY + ny) / 2).toFixed(0)} ${nx} ${ny}`,
        track: row.track,
        trunk: false
      })
    })
  })

  const xs = nodes.map((n) => n.x)
  const ys = nodes.map((n) => n.y)
  const x0 = Math.min(...xs) - 96
  const x1 = Math.max(...xs) + 96
  const y0 = Math.min(...ys) - 82
  const y1 = Math.max(...ys) + 70
  return { nodes, pos, edges, box: { x0, x1, y0, y1, w: x1 - x0, h: y1 - y0 } }
}

const mapLayout = buildVerticalMap()

// 触控交互（单指拖动 + 双指捏合缩放）
const svgEl = ref<SVGSVGElement | null>(null)
const worldEl = ref<SVGGElement | null>(null)
let tx = 0
let ty = 0
let scale = 0.65
let dragDist = 0
let pinchDist = 0
const pts = new Map<number, { x: number; y: number }>()

const clamp = (k: number) => Math.min(2.1, Math.max(0.42, k))

function apply() {
  if (!worldEl.value) return
  worldEl.value.setAttribute('transform', `translate(${tx.toFixed(1)} ${ty.toFixed(1)}) scale(${scale.toFixed(4)})`)
}

function fitAll() {
  const el = svgEl.value
  if (!el) return
  const r = el.getBoundingClientRect()
  if (r.width < 40 || r.height < 40) return
  const k = clamp(Math.min(r.width / mapLayout.box.w, r.height / mapLayout.box.h) * 0.96)
  scale = k
  tx = r.width / 2 - (mapLayout.box.x0 + mapLayout.box.w / 2) * k
  ty = r.height / 2 - (mapLayout.box.y0 + mapLayout.box.h / 2) * k
  focusedTrack.value = null
  apply()
}

function focusTrack(trackId: TrackId) {
  focusedTrack.value = focusedTrack.value === trackId ? null : trackId
  if (!focusedTrack.value) {
    fitAll()
    return
  }
  const el = svgEl.value
  if (!el) return
  const r = el.getBoundingClientRect()
  const list = [
    mapLayout.pos[`hub-${trackId}`],
    ...getProjectsByTrack(trackId).map((p) => mapLayout.pos[p.id])
  ].filter(Boolean)
  const xs = list.map((n) => n.x)
  const ys = list.map((n) => n.y)
  const w = Math.max(...xs) - Math.min(...xs) + 170
  const h = Math.max(...ys) - Math.min(...ys) + 150
  const k = clamp(Math.min(r.width / w, r.height / h, 1.25))
  scale = k
  tx = r.width / 2 - ((Math.max(...xs) + Math.min(...xs)) / 2) * k
  ty = r.height / 2 - ((Math.max(...ys) + Math.min(...ys)) / 2) * k
  apply()
}

function zoomBy(factor: number) {
  const el = svgEl.value
  if (!el) return
  const r = el.getBoundingClientRect()
  const cx = r.width / 2
  const cy = r.height / 2
  const next = clamp(scale * factor)
  tx = cx - ((cx - tx) * next) / scale
  ty = cy - ((cy - ty) * next) / scale
  scale = next
  apply()
}

function onDown(e: PointerEvent) {
  pts.set(e.pointerId, { x: e.clientX, y: e.clientY })
  dragDist = 0
  if (pts.size === 2) {
    const [a, b] = [...pts.values()]
    pinchDist = Math.hypot(a.x - b.x, a.y - b.y)
  }
}

function onMove(e: PointerEvent) {
  const prev = pts.get(e.pointerId)
  if (!prev) return
  const dx = e.clientX - prev.x
  const dy = e.clientY - prev.y
  prev.x = e.clientX
  prev.y = e.clientY

  if (pts.size === 1) {
    dragDist += Math.abs(dx) + Math.abs(dy)
    tx += dx
    ty += dy
    apply()
  } else if (pts.size === 2 && svgEl.value) {
    const [a, b] = [...pts.values()]
    const d = Math.hypot(a.x - b.x, a.y - b.y)
    if (pinchDist > 0) {
      const rect = svgEl.value.getBoundingClientRect()
      const mx = (a.x + b.x) / 2 - rect.left
      const my = (a.y + b.y) / 2 - rect.top
      const next = clamp((scale * d) / pinchDist)
      tx = mx - ((mx - tx) * next) / scale
      ty = my - ((my - ty) * next) / scale
      scale = next
      apply()
    }
    pinchDist = d
    dragDist = 99
  }
}

function onUp(e: PointerEvent) {
  pts.delete(e.pointerId)
  if (pts.size < 2) pinchDist = 0
}

function onNodeTap(id: string) {
  if (dragDist > 8) return
  if (PROJECT_MAP[id]) {
    store.openProject(id)
  } else if (id === 'me') {
    store.openAbout()
  } else if (id.startsWith('hub-')) {
    focusTrack(id.slice(4) as TrackId)
  }
}

onMounted(() => {
  fitAll()
})
</script>

<template>
  <div class="m-map-wrap">
    <div class="m-map-bar">
      <div class="m-seg" role="tablist" aria-label="星图浏览模式">
        <button type="button" :class="{ on: mode === 'canvas' }" @click="mode = 'canvas'">
          触控星图
        </button>
        <button type="button" :class="{ on: mode === 'tree' }" @click="mode = 'tree'">
          赛道脉络
        </button>
      </div>
      <span class="m-map-hint">{{ mode === 'canvas' ? '单指拖 · 双指捏合' : '单手点按直开档案' }}</span>
    </div>

    <!-- 模式 1：竖屏优化触控星图 -->
    <template v-if="mode === 'canvas'">
      <div class="m-map-stage">
        <svg
          ref="svgEl"
          class="m-map-svg"
          role="application"
          aria-label="移动端竖屏架构星图"
          @pointerdown="onDown"
          @pointermove="onMove"
          @pointerup="onUp"
          @pointercancel="onUp"
        >
          <defs>
            <clipPath id="m-me-clip">
              <circle r="36" />
            </clipPath>
          </defs>
          <g ref="worldEl">
            <path
              v-for="e in mapLayout.edges"
              :key="e.id"
              class="edge"
              :class="[`t-${e.track}`, { trunk: e.trunk }]"
              :opacity="focusedTrack && e.track !== focusedTrack ? 0.14 : 1"
              :d="e.d"
            />
            <g
              v-for="n in mapLayout.nodes"
              :key="n.id"
              class="node"
              :class="[n.kind === 'flagship' ? 'fl' : n.kind, n.track ? `t-${n.track}` : '']"
              :opacity="focusedTrack && n.id !== 'me' && n.track !== focusedTrack ? 0.18 : 1"
              :transform="`translate(${n.x} ${n.y})`"
              @click="onNodeTap(n.id)"
            >
              <circle class="b" :r="n.r" />
              <image
                v-if="n.kind === 'me'"
                :href="avatarUrl"
                :x="-n.r"
                :y="-n.r"
                :width="n.r * 2"
                :height="n.r * 2"
                clip-path="url(#m-me-clip)"
              />
              <text v-else-if="n.badge" class="rk">{{ n.badge }}</text>
              <text :x="n.lx" :y="n.ly" :text-anchor="n.anchor">{{ n.label }}</text>
            </g>
          </g>
        </svg>

        <!-- 右下角大号触控按钮 -->
        <div class="m-map-ctrl">
          <button type="button" aria-label="放大星图" @click="zoomBy(1.25)">+</button>
          <button type="button" aria-label="缩小星图" @click="zoomBy(0.8)">−</button>
          <button type="button" class="fit-btn" aria-label="居中重置" @click="fitAll">居中</button>
        </div>
      </div>

      <!-- 底部赛道快捷定位聚焦条 -->
      <div class="m-map-tracks" aria-label="快速聚焦赛道">
        <button type="button" :class="{ on: focusedTrack === null }" @click="fitAll">
          全景 25 项
        </button>
        <button
          v-for="t in TRACKS"
          :key="t.id"
          type="button"
          :class="[`t-${t.id}`, { on: focusedTrack === t.id }]"
          @click="focusTrack(t.id)"
        >
          <i aria-hidden="true"></i>{{ t.shortName }} ({{ getProjectsByTrack(t.id).length }})
        </button>
      </div>
    </template>

    <!-- 模式 2：单手零误触纵向赛道脉络树 -->
    <div v-else class="m-tree" style="overflow-y: auto; flex: 1">
      <div
        v-for="track in TRACKS"
        :key="track.id"
        class="m-tree-group"
        :class="`t-${track.id}`"
      >
        <button
          type="button"
          class="m-tree-hd"
          :aria-expanded="expandedTracks[track.id]"
          @click="expandedTracks[track.id] = !expandedTracks[track.id]"
        >
          <div>
            <b>{{ track.name }}</b>
            <small>{{ track.description }}</small>
          </div>
          <span class="cnt">{{ getProjectsByTrack(track.id).length }} 项 {{ expandedTracks[track.id] ? '▲' : '▼' }}</span>
        </button>

        <div v-if="expandedTracks[track.id]" class="m-tree-nodes">
          <button
            v-for="proj in getProjectsByTrack(track.id)"
            :key="proj.id"
            type="button"
            class="m-tree-node"
            :class="{ fl: Boolean(proj.flagshipRank) }"
            @click="store.openProject(proj.id)"
          >
            <span class="row1">
              <span v-if="proj.flagshipRank" class="tag">#{{ proj.flagshipRank }}</span>
              <b>{{ proj.shortName }}</b>
              <span class="met">{{ proj.heroMetric.value }}</span>
            </span>
            <p>{{ proj.tagline }}</p>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
