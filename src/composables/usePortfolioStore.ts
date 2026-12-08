import { reactive, computed } from 'vue'
import type { MobileTabId, PcViewMode, TrackId } from '../types/portfolio'
import { PROJECTS, PROJECT_MAP, PROFILE } from '../data'

const VISITED_KEY = 'zsw-portfolio-visited-v1'
const PC_VIEW_KEY = 'zsw-portfolio-pc-view-v1'
const MOBILE_BREAKPOINT = 900

function loadVisited(): string[] {
  try {
    const raw = localStorage.getItem(VISITED_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed)) {
      return parsed.filter((id): id is string => typeof id === 'string' && Boolean(PROJECT_MAP[id]))
    }
  } catch {
    // ignore storage errors
  }
  return []
}

function saveVisited(ids: Set<string>) {
  try {
    localStorage.setItem(VISITED_KEY, JSON.stringify([...ids]))
  } catch {
    // ignore storage errors
  }
}

function loadPcView(): PcViewMode {
  try {
    const saved = localStorage.getItem(PC_VIEW_KEY)
    if (saved === 'graph' || saved === 'list' || saved === 'resume') return saved
  } catch {
    // ignore
  }
  return 'graph'
}

const state = reactive({
  windowWidth: typeof window !== 'undefined' ? window.innerWidth : 1440,
  pcView: loadPcView() as PcViewMode,
  lastPortfolioPcView: 'graph' as 'graph' | 'list',
  mobileTab: 'home' as MobileTabId,
  activeProjectId: null as string | null,
  aboutOpen: false,
  searchOpen: false,
  visitedIds: new Set<string>(loadVisited()),
  selectedTrack: null as TrackId | null,
  selectedCapabilityId: null as string | null,
  toastMessage: '',
  toastVisible: false,
  printMode: false
})

let toastTimer: number | undefined
let initialized = false

function syncHash() {
  if (typeof window === 'undefined') return
  let nextHash = ''
  if (state.activeProjectId) {
    nextHash = `#/p/${state.activeProjectId}`
  } else if (state.windowWidth < MOBILE_BREAKPOINT) {
    nextHash = `#/m/${state.mobileTab}`
  } else {
    nextHash = `#/${state.pcView}`
  }
  if (window.location.hash !== nextHash) {
    try {
      window.history.replaceState(null, '', nextHash)
    } catch {
      window.location.hash = nextHash
    }
  }
}

function applyHash() {
  if (typeof window === 'undefined') return
  const hash = window.location.hash.replace(/^#\/?/, '')
  if (!hash) return
  if (hash.startsWith('p/')) {
    const id = hash.slice(2)
    if (PROJECT_MAP[id]) {
      state.activeProjectId = id
      state.aboutOpen = false
      state.visitedIds.add(id)
      saveVisited(state.visitedIds)
    }
    return
  }
  if (hash === 'graph' || hash === 'list' || hash === 'resume') {
    state.pcView = hash
    if (hash === 'graph' || hash === 'list') {
      state.lastPortfolioPcView = hash
    }
    if (hash === 'resume') {
      state.mobileTab = 'resume'
    }
    return
  }
  if (hash.startsWith('m/')) {
    const tab = hash.slice(2)
    if (tab === 'home' || tab === 'map' || tab === 'projects' || tab === 'resume') {
      state.mobileTab = tab
    }
  }
}

export function initPortfolioStore() {
  if (initialized || typeof window === 'undefined') return
  initialized = true
  state.windowWidth = window.innerWidth
  applyHash()

  window.addEventListener('resize', () => {
    state.windowWidth = window.innerWidth
  })

  window.addEventListener('hashchange', () => {
    applyHash()
  })

  window.addEventListener('afterprint', () => {
    state.printMode = false
  })
}

export function usePortfolioStore() {
  const isMobile = computed(() => state.windowWidth < MOBILE_BREAKPOINT)
  const visitedCount = computed(() => state.visitedIds.size)
  const totalCount = PROJECTS.length
  const visitedPercent = computed(() => Math.round((state.visitedIds.size / totalCount) * 100))
  const activeProject = computed(() =>
    state.activeProjectId ? PROJECT_MAP[state.activeProjectId] ?? null : null
  )

  function showToast(msg: string) {
    state.toastMessage = msg
    state.toastVisible = true
    if (toastTimer) window.clearTimeout(toastTimer)
    toastTimer = window.setTimeout(() => {
      state.toastVisible = false
    }, 2400)
  }

  function setPcView(view: PcViewMode) {
    state.pcView = view
    if (view === 'graph' || view === 'list') {
      state.lastPortfolioPcView = view
    }
    if (view === 'resume') {
      state.activeProjectId = null
      state.aboutOpen = false
    }
    try {
      localStorage.setItem(PC_VIEW_KEY, view)
    } catch {
      // ignore
    }
    syncHash()
  }

  function backFromResume() {
    setPcView(state.lastPortfolioPcView)
  }

  function setMobileTab(tab: MobileTabId) {
    state.mobileTab = tab
    syncHash()
  }

  function openProject(id: string) {
    if (!PROJECT_MAP[id]) return
    state.aboutOpen = false
    state.searchOpen = false
    state.activeProjectId = id
    if (!state.visitedIds.has(id)) {
      state.visitedIds.add(id)
      saveVisited(state.visitedIds)
    }
    syncHash()
  }

  function closeProject() {
    state.activeProjectId = null
    syncHash()
  }

  function openAbout() {
    state.activeProjectId = null
    state.searchOpen = false
    state.aboutOpen = true
  }

  function closeAbout() {
    state.aboutOpen = false
  }

  function closeAllOverlays() {
    state.activeProjectId = null
    state.aboutOpen = false
    state.searchOpen = false
    syncHash()
  }

  function openSearch() {
    state.searchOpen = true
  }

  function closeSearch() {
    state.searchOpen = false
  }

  function isVisited(id: string): boolean {
    return state.visitedIds.has(id)
  }

  function openRandomUnvisited() {
    const unvisited = PROJECTS.filter((p) => !state.visitedIds.has(p.id))
    const pool = unvisited.length > 0 ? unvisited : PROJECTS
    const picked = pool[Math.floor(Math.random() * pool.length)]
    if (picked) {
      openProject(picked.id)
      if (unvisited.length === 0) {
        showToast('已全部探索 26 个项目，随机再回看一篇')
      }
    }
  }

  function getAdjacentProjects(id: string) {
    const idx = PROJECTS.findIndex((p) => p.id === id)
    if (idx < 0) return { prev: null, next: null }
    const prev = PROJECTS[(idx - 1 + PROJECTS.length) % PROJECTS.length]
    const next = PROJECTS[(idx + 1) % PROJECTS.length]
    return { prev, next }
  }

  async function copyEmail(email = PROFILE.workEmail) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(email)
      } else {
        const ta = document.createElement('textarea')
        ta.value = email
        ta.style.position = 'fixed'
        ta.style.opacity = '0'
        document.body.appendChild(ta)
        ta.select()
        document.execCommand('copy')
        document.body.removeChild(ta)
      }
      showToast(`已复制邮箱：${email}`)
    } catch {
      showToast(`邮箱：${email}`)
    }
  }

  function triggerPrintResume() {
    if (isMobile.value) {
      state.printMode = true
      window.setTimeout(() => {
        window.print()
      }, 120)
    } else {
      if (state.pcView !== 'resume') {
        setPcView('resume')
        window.setTimeout(() => window.print(), 180)
      } else {
        window.print()
      }
    }
  }

  function setSelectedTrack(track: TrackId | null) {
    state.selectedTrack = track
  }

  function setSelectedCapability(capId: string | null) {
    state.selectedCapabilityId = state.selectedCapabilityId === capId ? null : capId
  }

  return {
    state,
    isMobile,
    visitedCount,
    totalCount,
    visitedPercent,
    activeProject,
    showToast,
    setPcView,
    backFromResume,
    setMobileTab,
    openProject,
    closeProject,
    openAbout,
    closeAbout,
    closeAllOverlays,
    openSearch,
    closeSearch,
    isVisited,
    openRandomUnvisited,
    getAdjacentProjects,
    copyEmail,
    triggerPrintResume,
    setSelectedTrack,
    setSelectedCapability
  }
}
