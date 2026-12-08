<script setup lang="ts">
import { ref, reactive, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import { avatarUrl } from '../../assets/avatar'
import {
  PROFILE,
  PROJECTS,
  PROJECT_MAP,
  FLAGSHIP_PROJECTS,
  TRACKS,
  TRACK_MAP,
  getProjectsByTrack
} from '../../data'
import type { TrackId } from '../../types/portfolio'
import { usePortfolioStore } from '../../composables/usePortfolioStore'

const store = usePortfolioStore()

interface GraphNode {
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

interface GraphEdge {
  id: string
  a: string
  b: string
  d: string
  track: TrackId
  trunk: boolean
  dur: number
  begin: number
}

interface RelEdge {
  id: string
  a: string
  b: string
  d: string
  track: TrackId
}

// =========================================================================
// 1. 静态图谱布局计算（4 象限清晰分布 + SDD 6 阶段顶部流水线）
// =========================================================================
const SDD_STAGES = [
  '需求采集',
  '访谈澄清',
  '高保真原型',
  'PRD/SDD',
  '评审包交付',
  '线上闭环'
]

function curvePath(a: { x: number; y: number }, b: { x: number; y: number }, bend = 0.08): string {
  const mx = (a.x + b.x) / 2
  const my = (a.y + b.y) / 2
  const dx = b.x - a.x
  const dy = b.y - a.y
  const cx = mx - dy * bend
  const cy = my + dx * bend
  return `M${a.x.toFixed(1)} ${a.y.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`
}

function buildGraphLayout() {
  const nodes: GraphNode[] = []
  const pos: Record<string, GraphNode> = {}
  const edges: GraphEdge[] = []
  const relEdges: RelEdge[] = []

  const addNode = (node: GraphNode) => {
    nodes.push(node)
    pos[node.id] = node
  }

  // 中心节点：朱胜武
  addNode({
    id: 'me',
    x: 0,
    y: 0,
    r: 42,
    kind: 'me',
    label: PROFILE.name,
    lx: 0,
    ly: 60,
    anchor: 'middle'
  })

  // 4 个赛道 Hub 配置：每个象限采用有机弧线 + 独立水平泳道分布，从几何上确保 25 个节点文字与圆环零碰撞
  const hubConfigs: Array<{
    track: TrackId
    x: number
    y: number
    baseX: number
    yStart: number
    yEnd: number
    curveBow: number
    order?: number[]
  }> = [
    {
      track: 'ai-biz',
      x: -285,
      y: -175,
      baseX: -545,
      yStart: -415,
      yEnd: -25,
      curveBow: -58,
      // 3 大旗舰位于视觉重心位置
      order: [7, 5, 2, 4, 1, 3, 0, 6]
    },
    {
      track: 'platform',
      x: -285,
      y: 205,
      baseX: -545,
      yStart: 75,
      yEnd: 395,
      curveBow: -58,
      order: [6, 5, 4, 0, 2, 3, 1]
    },
    {
      track: 'methodology',
      x: 285,
      y: -175,
      baseX: 545,
      yStart: -375,
      yEnd: -45,
      curveBow: 58,
      order: [2, 0, 3, 1, 4, 5]
    },
    {
      track: 'personal',
      x: 285,
      y: 205,
      baseX: 545,
      yStart: 105,
      yEnd: 345,
      curveBow: 50
    }
  ]

  hubConfigs.forEach((cfg, hIdx) => {
    const trackMeta = TRACK_MAP[cfg.track]
    const hubId = `hub-${cfg.track}`
    const isLeft = cfg.x < 0
    addNode({
      id: hubId,
      x: cfg.x,
      y: cfg.y,
      r: 23,
      track: cfg.track,
      kind: 'hub',
      label: trackMeta.name,
      // Hub 名称放在面向中央空白的一侧，完全避开向外发散的连线
      lx: isLeft ? 24 : -24,
      ly: cfg.y < 0 ? -30 : 38,
      anchor: isLeft ? 'start' : 'end'
    })

    // 主干边 me -> hub
    edges.push({
      id: `me-${hubId}`,
      a: 'me',
      b: hubId,
      d: curvePath(pos.me, pos[hubId], isLeft ? 0.06 : -0.06),
      track: cfg.track,
      trunk: true,
      dur: 2.6 + (hIdx % 4) * 0.45,
      begin: hIdx * 0.35
    })

    const rawProjects = getProjectsByTrack(cfg.track)
    const trackProjects = cfg.order
      ? cfg.order.map((i) => rawProjects[i]).filter(Boolean)
      : rawProjects
    const count = trackProjects.length
    trackProjects.forEach((proj, pIdx) => {
      const t = count === 1 ? 0.5 : pIdx / (count - 1)
      const isFl = Boolean(proj.flagshipRank)
      const r = isFl ? 25 : 12.5
      // 柔和的向外弧凸（sin 曲线）+ 旗舰轻微内聚突出层次，每行严格分配独立水平泳道
      const bow = Math.sin(t * Math.PI) * cfg.curveBow
      const nx = cfg.baseX + bow + (isFl ? (isLeft ? 34 : -34) : 0)
      const ny = cfg.yStart + t * (cfg.yEnd - cfg.yStart)

      const anchor: 'start' | 'end' = isLeft ? 'end' : 'start'
      const lx = isLeft ? -(r + 11) : r + 11
      const ly = 4

      addNode({
        id: proj.id,
        x: nx,
        y: ny,
        r,
        track: cfg.track,
        kind: isFl ? 'flagship' : 'leaf',
        label: proj.shortName,
        badge: isFl ? `#${proj.flagshipRank}` : undefined,
        lx,
        ly,
        anchor
      })

      edges.push({
        id: `${hubId}-${proj.id}`,
        a: hubId,
        b: proj.id,
        d: curvePath(pos[hubId], pos[proj.id], (t - 0.5) * 0.16),
        track: cfg.track,
        trunk: false,
        dur: 3.3 + ((pIdx + hIdx) % 5) * 0.42,
        begin: ((pIdx + hIdx) % 7) * 0.32
      })
    })
  })

  // 跨项目关联虚线（悬停/选中时显现）
  const seenPair = new Set<string>()
  PROJECTS.forEach((proj) => {
    proj.relatedIds.forEach((relId) => {
      if (!pos[relId]) return
      const key = [proj.id, relId].sort().join('::')
      if (seenPair.has(key)) return
      seenPair.add(key)
      relEdges.push({
        id: `rel-${key}`,
        a: proj.id,
        b: relId,
        d: curvePath(pos[proj.id], pos[relId], 0.14),
        track: proj.track
      })
    })
  })

  // 顶部 SDD 6 阶段微缩流水线几何位置（居中偏右上，与 prd-sdd-skill 相连）
  const pipe = {
    x: -252,
    y: -468,
    w: 74,
    h: 30,
    gap: 86,
    stages: SDD_STAGES
  }
  const pipeRight = pipe.x + (pipe.stages.length - 1) * pipe.gap + pipe.w
  const pipeRailY = pipe.y + pipe.h / 2
  const pipeRail = `M${pipe.x + pipe.w / 2} ${pipeRailY} H${pipe.x + (pipe.stages.length - 1) * pipe.gap + pipe.w / 2}`

  const sddNode = pos['prd-sdd-skill']
  const pipeAnchorX = pipe.x + 3.5 * pipe.gap + pipe.w / 2
  const pipeLink = sddNode
    ? `M${pipeAnchorX.toFixed(1)} ${(pipe.y + pipe.h + 18).toFixed(1)} Q${((pipeAnchorX + sddNode.x) / 2).toFixed(1)} ${((pipe.y + sddNode.y) / 2 - 20).toFixed(1)} ${sddNode.x.toFixed(1)} ${(sddNode.y - sddNode.r).toFixed(1)}`
    : ''

  const xs = nodes.map((n) => n.x)
  const ys = nodes.map((n) => n.y)
  const x0 = Math.min(...xs, pipe.x) - 140
  const x1 = Math.max(...xs, pipeRight) + 150
  const y0 = Math.min(...ys, pipe.y - 32) - 24
  const y1 = Math.max(...ys) + 52

  return {
    nodes,
    pos,
    edges,
    relEdges,
    pipe,
    pipeRight,
    pipeRail,
    pipeLink,
    box: { x0, x1, y0, y1, w: x1 - x0, h: y1 - y0 }
  }
}

const layout = buildGraphLayout()
const reducedMotion =
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

// =========================================================================
// 2. 平移、缩放、防碰撞自动适配与 Minimap
// =========================================================================
const cvEl = ref<SVGSVGElement | null>(null)
const worldEl = ref<SVGGElement | null>(null)
const miniEl = ref<SVGSVGElement | null>(null)
const miniVwEl = ref<SVGRectElement | null>(null)
const meEl = ref<HTMLElement | null>(null)
const navEl = ref<HTMLElement | null>(null)
const dockEl = ref<HTMLElement | null>(null)

const isDragging = ref(false)
const paused = ref(false)
const currentLiveIdx = ref(0)

let tx = 0
let ty = 0
let scale = 1
let animFrame = 0
let userInteracted = false
let dragDist = 0
const pointers = new Map<number, { x: number; y: number }>()

const clampScale = (k: number) => Math.min(2.2, Math.max(0.45, k))

function getSafeArea() {
  const vw = window.innerWidth
  const vh = window.innerHeight
  const dockRect = dockEl.value?.getBoundingClientRect()
  return {
    x: 20,
    y: 72,
    w: vw - 40 - (vw > 1180 ? 248 : 0),
    h: (dockRect?.top ?? vh - 146) - 86
  }
}

function applyTransform() {
  const g = worldEl.value
  if (!g) return
  g.setAttribute('transform', `translate(${tx.toFixed(1)} ${ty.toFixed(1)}) scale(${scale.toFixed(4)})`)
  g.style.setProperty('--lf', Math.min(22, Math.max(12, 14.5 / Math.sqrt(scale))).toFixed(1))
  g.classList.toggle('lod-far', scale < 0.46)

  const rect = miniVwEl.value
  if (rect) {
    const area = getSafeArea()
    rect.setAttribute('x', String((area.x - tx) / scale))
    rect.setAttribute('y', String((area.y - ty) / scale))
    rect.setAttribute('width', String(area.w / scale))
    rect.setAttribute('height', String(area.h / scale))
  }
}

function centerOn(wx: number, wy: number, k: number) {
  const area = getSafeArea()
  return {
    tx: area.x + area.w / 2 - wx * k,
    ty: area.y + area.h / 2 - wy * k,
    k
  }
}

function animateTo(target: { tx: number; ty: number; k: number }, duration = 480) {
  cancelAnimationFrame(animFrame)
  if (reducedMotion || duration <= 0) {
    tx = target.tx
    ty = target.ty
    scale = target.k
    applyTransform()
    return
  }
  const start = { tx, ty, k: scale }
  const t0 = performance.now()
  const step = (now: number) => {
    const p = Math.min(1, (now - t0) / duration)
    const ease = 1 - Math.pow(1 - p, 3)
    tx = start.tx + (target.tx - start.tx) * ease
    ty = start.ty + (target.ty - start.ty) * ease
    scale = start.k + (target.k - start.k) * ease
    applyTransform()
    if (p < 1) animFrame = requestAnimationFrame(step)
  }
  animFrame = requestAnimationFrame(step)
}

function hasHudCollision(safe: { x: number; y: number; w: number; h: number }): boolean {
  const hudRects = [meEl.value, navEl.value]
    .map((el) => el?.getBoundingClientRect())
    .filter((r): r is DOMRect => Boolean(r && r.width > 0))
  const els = worldEl.value?.querySelectorAll('.node, .pipe') ?? []
  for (const el of els) {
    const r = el.getBoundingClientRect()
    if (
      r.left < safe.x - 4 ||
      r.top < safe.y - 4 ||
      r.right > safe.x + safe.w + 4 ||
      r.bottom > safe.y + safe.h + 4
    ) {
      return true
    }
    for (const hr of hudRects) {
      if (r.left < hr.right + 8 && r.right > hr.left - 8 && r.top < hr.bottom + 8 && r.bottom > hr.top - 8) {
        return true
      }
    }
  }
  return false
}

function fitView(animate = true) {
  const safe = getSafeArea()
  if (safe.w < 80 || safe.h < 80) return
  const baseScale = clampScale(Math.min(safe.w / layout.box.w, safe.h / layout.box.h) * 0.96)
  const cx = layout.box.x0 + layout.box.w / 2
  const cy = layout.box.y0 + layout.box.h / 2
  let best = centerOn(cx, cy, baseScale)

  // 自动试探防碰撞缩放与轻微平移，避免遮挡左上 MeCard 与右上 NavPanel
  const prev = { tx, ty, k: scale }
  let found: typeof best | null = null
  outer: for (const factor of [1, 0.94, 0.88, 0.82, 0.76, 0.7]) {
    for (const dy of [0, 26, 48]) {
      for (const dx of [0, 42, 84, 126]) {
        const cand = centerOn(cx, cy, clampScale(baseScale * factor))
        const shifted = { tx: cand.tx + dx, ty: cand.ty + dy, k: cand.k }
        tx = shifted.tx
        ty = shifted.ty
        scale = shifted.k
        applyTransform()
        if (!hasHudCollision(safe)) {
          found = shifted
          break outer
        }
      }
    }
  }
  tx = prev.tx
  ty = prev.ty
  scale = prev.k
  applyTransform()
  best = found ?? best
  animate ? animateTo(best, 480) : animateTo(best, 0)
}

function zoomAt(clientX: number, clientY: number, nextScale: number) {
  const k = clampScale(nextScale)
  tx = clientX - ((clientX - tx) * k) / scale
  ty = clientY - ((clientY - ty) * k) / scale
  scale = k
  applyTransform()
}

function stepZoom(dir: 1 | -1) {
  userInteracted = true
  const area = getSafeArea()
  const cx = area.x + area.w / 2
  const cy = area.y + area.h / 2
  const k = clampScale(scale * (dir > 0 ? 1.28 : 1 / 1.28))
  animateTo(
    {
      tx: cx - ((cx - tx) * k) / scale,
      ty: cy - ((cy - ty) * k) / scale,
      k
    },
    260
  )
}

function flyToNode(nodeId: string) {
  const n = layout.pos[nodeId]
  if (!n) return
  const area = getSafeArea()
  const drawerReserve = Math.min(540, window.innerWidth * 0.45)
  const k = Math.max(scale, 0.92)
  const targetX = area.x + Math.max(220, area.w - drawerReserve) / 2
  const targetY = area.y + area.h / 2
  animateTo({ tx: targetX - n.x * k, ty: targetY - n.y * k, k }, 460)
}

function onPointerDown(e: PointerEvent) {
  userInteracted = true
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
  dragDist = 0
  cancelAnimationFrame(animFrame)
}

function onPointerMove(e: PointerEvent) {
  const p = pointers.get(e.pointerId)
  if (!p) return
  const dx = e.clientX - p.x
  const dy = e.clientY - p.y
  dragDist += Math.abs(dx) + Math.abs(dy)
  if (dragDist > 4) {
    isDragging.value = true
    if (cvEl.value && !cvEl.value.hasPointerCapture(e.pointerId)) {
      cvEl.value.setPointerCapture(e.pointerId)
    }
    peek.show = false
  }
  tx += dx
  ty += dy
  p.x = e.clientX
  p.y = e.clientY
  applyTransform()
}

function onPointerUp(e: PointerEvent) {
  pointers.delete(e.pointerId)
  if (pointers.size === 0) {
    isDragging.value = false
  }
}

function onWheel(e: WheelEvent) {
  userInteracted = true
  const factor = Math.exp(-e.deltaY * (e.ctrlKey ? 0.008 : 0.0016))
  zoomAt(e.clientX, e.clientY, scale * factor)
}

// Minimap 点击与拖拽
function panFromMini(e: PointerEvent) {
  if (!miniEl.value) return
  const r = miniEl.value.getBoundingClientRect()
  const ratio = Math.max(layout.box.w / r.width, layout.box.h / r.height)
  const wx = layout.box.x0 + layout.box.w / 2 + (e.clientX - r.left - r.width / 2) * ratio
  const wy = layout.box.y0 + layout.box.h / 2 + (e.clientY - r.top - r.height / 2) * ratio
  const next = centerOn(wx, wy, scale)
  tx = next.tx
  ty = next.ty
  applyTransform()
}

function onMiniDown(e: PointerEvent) {
  userInteracted = true
  miniEl.value?.setPointerCapture(e.pointerId)
  panFromMini(e)
}

function onMiniMove(e: PointerEvent) {
  if (miniEl.value?.hasPointerCapture(e.pointerId)) {
    panFromMini(e)
  }
}

// =========================================================================
// 3. 高亮链路、赛道过滤与 Hover 预览卡
// =========================================================================
const focusSet = ref<Set<string> | null>(null)
const focusRoot = ref<string | null>(null)
const filterTrack = computed(() => store.state.selectedTrack)

function computeHighlightIds(nodeId: string | null): Set<string> | null {
  if (!nodeId) return null
  if (nodeId === 'me') return new Set(['me'])
  const n = layout.pos[nodeId]
  if (!n) return null
  if (n.kind === 'hub' && n.track) {
    return new Set(['me', nodeId, ...getProjectsByTrack(n.track).map((p) => p.id)])
  }
  const proj = PROJECT_MAP[nodeId]
  const ids = new Set<string>(['me', `hub-${n.track}`, nodeId])
  if (proj) {
    proj.relatedIds.forEach((rid) => ids.add(rid))
  }
  return ids
}

function setHighlight(nodeId: string | null) {
  focusRoot.value = nodeId
  focusSet.value = computeHighlightIds(nodeId)
}

function isEdgeHighlighted(e: GraphEdge): boolean {
  if (!focusSet.value) return false
  return focusSet.value.has(e.a) && focusSet.value.has(e.b)
}

function isRelHighlighted(e: RelEdge): boolean {
  if (!focusRoot.value) return false
  return e.a === focusRoot.value || e.b === focusRoot.value
}

function isEdgeOff(e: GraphEdge): boolean {
  return Boolean(filterTrack.value && e.track !== filterTrack.value)
}

function isNodeOff(n: GraphNode): boolean {
  return Boolean(filterTrack.value && n.id !== 'me' && n.track !== filterTrack.value)
}

function toggleTrackFilter(trackId: TrackId) {
  const next = filterTrack.value === trackId ? null : trackId
  store.setSelectedTrack(next)
  if (!next) {
    fitView(true)
    return
  }
  const trackNodes = [
    layout.pos[`hub-${next}`],
    ...getProjectsByTrack(next).map((p) => layout.pos[p.id])
  ].filter(Boolean)
  const xs = trackNodes.map((n) => n.x)
  const ys = trackNodes.map((n) => n.y)
  const area = getSafeArea()
  const w = Math.max(...xs) - Math.min(...xs) + 320
  const h = Math.max(...ys) - Math.min(...ys) + 180
  const k = clampScale(Math.min(area.w / w, area.h / h, 1.25))
  animateTo(centerOn((Math.max(...xs) + Math.min(...xs)) / 2, (Math.max(...ys) + Math.min(...ys)) / 2, k), 480)
}

function onNodeClick(nodeId: string) {
  if (dragDist > 4) return
  if (PROJECT_MAP[nodeId]) {
    store.openProject(nodeId)
  } else if (nodeId.startsWith('hub-')) {
    toggleTrackFilter(nodeId.slice(4) as TrackId)
  } else if (nodeId === 'me') {
    store.openAbout()
  }
}

// Hover 预览卡
const peek = reactive({
  show: false,
  id: '',
  x: 0,
  y: 0
})

const peekProject = computed(() => PROJECT_MAP[peek.id] ?? null)
const peekTrack = computed(() =>
  peek.id.startsWith('hub-') ? TRACK_MAP[peek.id.slice(4) as TrackId] ?? null : null
)

function showPeekForNode(el: Element, nodeId: string) {
  setHighlight(nodeId)
  if (nodeId === 'me') return
  const r = el.getBoundingClientRect()
  peek.id = nodeId
  peek.x = Math.min(window.innerWidth - 332, Math.max(16, r.right + 16))
  peek.y = Math.max(16, Math.min(window.innerHeight - 230, r.top + r.height / 2 - 80))
  peek.show = true
}

function onNodeOver(e: PointerEvent) {
  if (e.pointerType === 'touch' || isDragging.value) return
  const g = (e.target as Element)?.closest('.node')
  const id = g?.getAttribute('data-id')
  if (g && id) showPeekForNode(g, id)
}

function onNodeOut(e: PointerEvent) {
  const g = (e.target as Element)?.closest('.node')
  if (g && !g.contains(e.relatedTarget as Node | null)) {
    peek.show = false
    setHighlight(store.state.activeProjectId)
  }
}

function onNodeFocus(e: FocusEvent) {
  const g = (e.target as Element)?.closest('.node')
  const id = g?.getAttribute('data-id')
  if (g && id) showPeekForNode(g, id)
}

function onNodeBlur() {
  peek.show = false
  setHighlight(store.state.activeProjectId)
}

function togglePause() {
  paused.value = !paused.value
  if (paused.value) {
    cvEl.value?.pauseAnimations?.()
  } else {
    cvEl.value?.unpauseAnimations?.()
  }
}

const currentLive = computed(() => PROFILE.liveNow[currentLiveIdx.value % PROFILE.liveNow.length])

function countTrackVisited(trackId: TrackId) {
  return getProjectsByTrack(trackId).filter((p) => store.isVisited(p.id)).length
}

watch(
  () => store.state.activeProjectId,
  (id) => {
    peek.show = false
    setHighlight(id)
    if (id) flyToNode(id)
  }
)

let resizeObs: ResizeObserver | null = null
let liveTimer: number | undefined

onMounted(() => {
  fitView(false)
  if (store.state.activeProjectId) {
    setHighlight(store.state.activeProjectId)
    flyToNode(store.state.activeProjectId)
  }
  resizeObs = new ResizeObserver(() => {
    if (!userInteracted && !store.state.activeProjectId) {
      fitView(false)
    }
  })
  if (cvEl.value) resizeObs.observe(cvEl.value)
  if (dockEl.value) resizeObs.observe(dockEl.value)

  if (!reducedMotion && PROFILE.liveNow.length > 1) {
    liveTimer = window.setInterval(() => {
      if (!document.hidden && !paused.value) {
        currentLiveIdx.value = (currentLiveIdx.value + 1) % PROFILE.liveNow.length
      }
    }, 4500)
  }
})

onBeforeUnmount(() => {
  cancelAnimationFrame(animFrame)
  resizeObs?.disconnect()
  if (liveTimer) window.clearInterval(liveTimer)
})
</script>

<template>
  <div class="pc-graph theme-graph" :class="{ paused }">
    <!-- 核心 SVG 无限画布 -->
    <svg
      ref="cvEl"
      class="cv"
      :class="{ drag: isDragging }"
      role="application"
      aria-label="朱胜武 25 个项目交互式产品架构图谱：拖动平移，滚轮缩放，Tab 切换焦点，回车打开档案"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @pointercancel="onPointerUp"
      @wheel.prevent="onWheel"
    >
      <defs>
        <clipPath id="zsw-me-clip">
          <circle r="42" />
        </clipPath>
      </defs>

      <g
        ref="worldEl"
        class="world"
        :class="{ focus: Boolean(focusSet), filter: Boolean(filterTrack) }"
      >
        <!-- 连线与流动数据光点 -->
        <g>
          <template v-for="edge in layout.edges" :key="edge.id">
            <path
              class="edge"
              :class="[
                edge.trunk ? 'trunk' : 'leaf',
                `t-${edge.track}`,
                { hl: isEdgeHighlighted(edge), off: isEdgeOff(edge) }
              ]"
              :d="edge.d"
            />
            <circle
              v-if="!reducedMotion"
              :r="edge.trunk ? 4 : 2.6"
              class="pulse"
              :class="[`t-${edge.track}`, { hl: isEdgeHighlighted(edge), off: isEdgeOff(edge) }]"
            >
              <animateMotion
                :dur="`${edge.dur}s`"
                repeatCount="indefinite"
                :path="edge.d"
                :begin="`${edge.begin}s`"
              />
            </circle>
          </template>

          <!-- 悬停/选中时显现的跨项目关联虚线 -->
          <path
            v-for="rel in layout.relEdges"
            :key="rel.id"
            class="edge rel"
            :class="[`t-${rel.track}`, { hl: isRelHighlighted(rel) }]"
            :d="rel.d"
          />
        </g>

        <!-- 顶部微缩流水线：AI 产品 SDD 交付引擎（6 阶段） -->
        <g
          class="pipe t-methodology"
          role="button"
          tabindex="0"
          aria-label="AI 产品 SDD 交付引擎 6 阶段流水线，点击打开 PRD-Writer 与 SDD 旗舰档案"
          @click="dragDist <= 4 && store.openProject('prd-sdd-skill')"
          @keydown.enter.prevent="store.openProject('prd-sdd-skill')"
          @keydown.space.prevent="store.openProject('prd-sdd-skill')"
        >
          <path
            class="edge leaf t-methodology"
            :class="{ hl: focusSet?.has('prd-sdd-skill') }"
            :d="layout.pipeLink"
            stroke-dasharray="4 5"
          />
          <rect
            class="pipe-box"
            :x="layout.pipe.x - 14"
            :y="layout.pipe.y - 30"
            :width="layout.pipeRight - layout.pipe.x + 28"
            :height="layout.pipe.h + 52"
            rx="12"
          />
          <text class="cap" :x="layout.pipe.x" :y="layout.pipe.y - 11">
            AI 产品 SDD 交付引擎（6 阶段）
          </text>
          <text class="cap-sub" :x="layout.pipeRight" :y="layout.pipe.y - 11">
            渗透率 2% → 58% · 点击看档案
          </text>
          <path class="edge leaf t-methodology" :d="layout.pipeRail" />
          <g v-for="(stage, idx) in layout.pipe.stages" :key="stage">
            <rect
              class="st"
              :x="layout.pipe.x + idx * layout.pipe.gap"
              :y="layout.pipe.y"
              :width="layout.pipe.w"
              :height="layout.pipe.h"
              rx="7"
              :style="{ '--i': idx }"
            />
            <text
              class="st-lbl"
              :x="layout.pipe.x + idx * layout.pipe.gap + layout.pipe.w / 2"
              :y="layout.pipe.y + layout.pipe.h / 2"
              :style="{ '--i': idx }"
            >
              {{ stage }}
            </text>
            <text
              class="st-no"
              :x="layout.pipe.x + idx * layout.pipe.gap + layout.pipe.w / 2"
              :y="layout.pipe.y + layout.pipe.h + 13"
            >
              S{{ idx + 1 }}
            </text>
          </g>
          <circle v-if="!reducedMotion" r="3.6" class="pulse t-methodology">
            <animateMotion dur="6s" repeatCount="indefinite" :path="layout.pipeRail" />
          </circle>
        </g>

        <!-- 节点层 -->
        <g
          @pointerover="onNodeOver"
          @pointerout="onNodeOut"
          @focusin="onNodeFocus"
          @focusout="onNodeBlur"
        >
          <g
            v-for="node in layout.nodes"
            :key="node.id"
            class="node"
            :class="[
              node.kind === 'flagship' ? 'fl' : node.kind,
              node.track ? `t-${node.track}` : '',
              {
                hl: focusSet?.has(node.id),
                on: store.state.activeProjectId === node.id,
                seen: (node.kind === 'flagship' || node.kind === 'leaf') && store.isVisited(node.id),
                fresh: (node.kind === 'flagship' || node.kind === 'leaf') && !store.isVisited(node.id),
                off: isNodeOff(node)
              }
            ]"
            :data-id="node.id"
            :transform="`translate(${node.x.toFixed(1)} ${node.y.toFixed(1)})`"
            tabindex="0"
            role="button"
            :aria-label="node.label"
            @click="onNodeClick(node.id)"
            @keydown.enter.prevent="onNodeClick(node.id)"
            @keydown.space.prevent="onNodeClick(node.id)"
          >
            <circle v-if="node.kind === 'me'" class="me-glow" :r="node.r + 18" />
            <circle v-if="node.kind !== 'hub'" class="ring" :r="node.r + 6" />
            <circle class="b" :r="node.r" />
            <image
              v-if="node.kind === 'me'"
              class="avi"
              :href="avatarUrl"
              :x="-node.r"
              :y="-node.r"
              :width="node.r * 2"
              :height="node.r * 2"
              clip-path="url(#zsw-me-clip)"
              preserveAspectRatio="xMidYMid slice"
            />
            <text v-else-if="node.badge" class="rk">{{ node.badge }}</text>
            <text :x="node.lx" :y="node.ly" :text-anchor="node.anchor">{{ node.label }}</text>
          </g>
        </g>
      </g>
    </svg>

    <!-- 左上 MeCard -->
    <header ref="meEl" class="ov me-card">
      <button
        type="button"
        class="av"
        aria-label="朱胜武插画头像，打开关于我 · 自述"
        @click="store.openAbout()"
      >
        <img :src="avatarUrl" alt="" width="50" height="50" />
      </button>

      <h1>
        {{ PROFILE.name }}
        <small>高级 AI 产品经理 · AI 业务闭环与产品工程化</small>
      </h1>
      <p class="org">
        洋葱学园 · 武汉电销技术 · {{ PROFILE.experienceSummary }}
      </p>

      <nav class="acts" aria-label="快捷操作">
        <button type="button" @click="store.setPcView('resume')">简历</button>
        <button type="button" :title="PROFILE.workEmail" @click="store.copyEmail(PROFILE.workEmail)">
          复制邮箱
        </button>
        <button type="button" @click="store.openAbout()">关于我</button>
        <button type="button" aria-keyshortcuts="/ Meta+K Control+K" @click="store.openSearch()">
          搜索 <kbd>/</kbd>
        </button>
      </nav>

      <div class="live">
        <i class="dot-live" aria-hidden="true"></i>
        <span>正在做</span>
        <button
          type="button"
          class="now"
          :title="currentLive.status"
          @click="store.openProject(currentLive.projectId)"
        >
          {{ currentLive.name }}
        </button>
      </div>
    </header>

    <!-- 顶部横向滚动 Ticker -->
    <section class="ov tick" aria-label="2021 至 2026 关键里程碑动态">
      <span class="lbl"><i class="dot-live" aria-hidden="true"></i>里程碑</span>
      <div class="tick__vp">
        <div class="tick__row">
          <template v-for="dup in 2" :key="dup">
            <button
              v-for="(item, idx) in PROFILE.ticker"
              :key="`${dup}-${idx}`"
              type="button"
              :aria-hidden="dup === 2 ? 'true' : undefined"
              :tabindex="dup === 2 || !item.projectId ? -1 : 0"
              @click="item.projectId && store.openProject(item.projectId)"
            >
              <b>{{ item.date }}</b>{{ item.text }}
            </button>
          </template>
        </div>
      </div>
    </section>

    <!-- 右上 NavPanel（视图切换 + Minimap + 探索进度 + 缩放工具） -->
    <aside ref="navEl" class="ov nav" aria-label="视图与画布导航">
      <div class="pf-switch nav__switch" role="group" aria-label="切换视图">
        <button type="button" :aria-pressed="store.state.pcView === 'graph'" @click="store.setPcView('graph')">
          图谱
        </button>
        <button type="button" :aria-pressed="store.state.pcView === 'list'" @click="store.setPcView('list')">
          列表
        </button>
        <button type="button" :aria-pressed="store.state.pcView === 'resume'" @click="store.setPcView('resume')">
          简历
        </button>
      </div>

      <svg
        ref="miniEl"
        class="mini"
        :viewBox="`${layout.box.x0} ${layout.box.y0} ${layout.box.w} ${layout.box.h}`"
        role="img"
        aria-label="架构图小地图，点击或拖拽快速移动视口"
        @pointerdown="onMiniDown"
        @pointermove="onMiniMove"
      >
        <circle
          v-for="node in layout.nodes"
          :key="node.id"
          :cx="node.x"
          :cy="node.y"
          :r="node.kind === 'me' ? 28 : node.kind === 'flagship' ? 20 : node.kind === 'hub' ? 16 : 10"
          :class="node.track ? `t-${node.track}` : ''"
          :opacity="node.kind === 'leaf' ? 0.65 : 0.95"
        />
        <rect ref="miniVwEl" class="vw" rx="14" />
      </svg>

      <div class="prog">
        <span>已探索</span>
        <b>{{ store.visitedCount.value }}/{{ store.totalCount }}</b>
        <span class="bar"><i :style="{ width: `${store.visitedPercent.value}%` }"></i></span>
      </div>

      <div class="tools">
        <button type="button" title="缩小" aria-label="缩小画布" @click="stepZoom(-1)">−</button>
        <button type="button" title="放大" aria-label="放大画布" @click="stepZoom(1)">+</button>
        <button type="button" title="全景重置" @click="store.setSelectedTrack(null); fitView(true)">
          全景
        </button>
        <button
          type="button"
          :aria-pressed="paused"
          :title="paused ? '继续动效' : '暂停动效'"
          @click="togglePause"
        >
          {{ paused ? '继续' : '暂停' }}
        </button>
      </div>
    </aside>

    <!-- 底部 FlagshipDock（旗舰 Top 6 + 4 赛道筛选芯片） -->
    <section ref="dockEl" class="ov dock" aria-label="旗舰项目与赛道筛选">
      <div>
        <div class="fl-h">
          <span class="lbl">旗舰项目 Top 6 · 全部 25 项真实核实</span>
          <p>悬停高亮图谱分支 · 点击飞往居中并打开档案</p>
        </div>
        <div class="fls">
          <button
            v-for="fl in FLAGSHIP_PROJECTS"
            :key="fl.id"
            type="button"
            class="fc"
            :class="[
              `t-${fl.track}`,
              {
                seen: store.isVisited(fl.id),
                on: store.state.activeProjectId === fl.id
              }
            ]"
            @mouseenter="setHighlight(fl.id)"
            @mouseleave="setHighlight(store.state.activeProjectId)"
            @click="store.openProject(fl.id)"
          >
            <i class="sn" aria-hidden="true"></i>
            <span class="rk">#{{ fl.flagshipRank }} {{ TRACK_MAP[fl.track].shortName }}</span>
            <span class="nm">{{ fl.shortName }}</span>
            <span class="mt">
              <b>{{ fl.heroMetric.value }}</b>
              <span>{{ fl.heroMetric.label }}</span>
            </span>
          </button>
        </div>
      </div>

      <div class="gps" role="group" aria-label="按赛道单选过滤">
        <div class="fl-h">
          <span class="lbl">4 大赛道筛选</span>
          <p>{{ filterTrack ? '再点取消过滤' : '点选聚焦单赛道' }}</p>
        </div>
        <button
          v-for="track in TRACKS"
          :key="track.id"
          type="button"
          class="gp"
          :class="`t-${track.id}`"
          :aria-pressed="filterTrack === track.id"
          @click="toggleTrackFilter(track.id)"
        >
          <span class="t">
            <span>{{ track.shortName }}</span>
            <em>{{ countTrackVisited(track.id) }}/{{ getProjectsByTrack(track.id).length }}</em>
          </span>
          <span class="ds" aria-hidden="true">
            <i
              v-for="p in getProjectsByTrack(track.id)"
              :key="p.id"
              :class="{ v: store.isVisited(p.id) }"
            ></i>
          </span>
        </button>
      </div>
    </section>

    <!-- 节点 Hover 预览浮窗 -->
    <div
      class="peek"
      :class="{ show: peek.show && (peekProject || peekTrack) }"
      :style="{ left: `${peek.x}px`, top: `${peek.y}px` }"
      aria-hidden="true"
    >
      <template v-if="peekProject">
        <div class="k" :class="`t-${peekProject.track}`">
          <i></i>
          <span>{{ TRACK_MAP[peekProject.track].name }}</span>
          <span>· {{ peekProject.period }}</span>
        </div>
        <h3>{{ peekProject.name }}</h3>
        <p>{{ peekProject.tagline }}</p>
        <div class="m">
          <b>{{ peekProject.heroMetric.value }}</b>
          <span>{{ peekProject.heroMetric.label }}</span>
        </div>
        <p class="h">点击居中并展开完整档案（含来源与关键判断）</p>
      </template>

      <template v-else-if="peekTrack">
        <div class="k" :class="`t-${peekTrack.id}`">
          <i></i>
          <span>赛道 Hub · {{ getProjectsByTrack(peekTrack.id).length }} 个项目</span>
        </div>
        <h3>{{ peekTrack.name }}</h3>
        <p>{{ peekTrack.description }}</p>
        <p class="h">点击单独过滤聚焦该赛道</p>
      </template>
    </div>
  </div>
</template>
