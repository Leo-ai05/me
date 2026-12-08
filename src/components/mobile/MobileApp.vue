<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { avatarUrl } from '../../assets/avatar'
import { PROFILE } from '../../data'
import type { MobileTabId } from '../../types/portfolio'
import { usePortfolioStore } from '../../composables/usePortfolioStore'
import MobileHomeTab from './MobileHomeTab.vue'
import MobileMapTab from './MobileMapTab.vue'
import MobileProjectsTab from './MobileProjectsTab.vue'
import MobileResumeTab from './MobileResumeTab.vue'
import MobileBottomSheet from './MobileBottomSheet.vue'

const store = usePortfolioStore()
const liveIdx = ref(0)
const currentLive = computed(() => PROFILE.liveNow[liveIdx.value % PROFILE.liveNow.length])

const tabs: Array<{ id: MobileTabId; label: string }> = [
  { id: 'home', label: '精选' },
  { id: 'map', label: '星图' },
  { id: 'projects', label: '项目' },
  { id: 'resume', label: '简历' }
]

let timer: number | undefined
onMounted(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!reduced) {
    timer = window.setInterval(() => {
      if (!document.hidden) {
        liveIdx.value = (liveIdx.value + 1) % PROFILE.liveNow.length
      }
    }, 4500)
  }
})
onBeforeUnmount(() => {
  if (timer) window.clearInterval(timer)
})

function switchTab(id: MobileTabId) {
  store.setMobileTab(id)
  window.scrollTo({ top: 0, behavior: 'auto' })
}
</script>

<template>
  <div class="m-app theme-mobile no-print">
    <!-- 沉浸式紧凑顶栏 -->
    <header class="m-header">
      <div class="m-header__main">
        <div class="m-header__who">
          <button
            type="button"
            class="m-header__av"
            aria-label="打开朱胜武个人自述"
            @click="store.openAbout()"
          >
            <img :src="avatarUrl" alt="" width="40" height="40" />
          </button>
          <button type="button" class="m-header__txt" @click="store.openAbout()">
            <h1>{{ PROFILE.name }} <span>26 项目</span></h1>
            <p>{{ PROFILE.shortTitle }}</p>
          </button>
        </div>

        <div class="m-header__acts">
          <button
            type="button"
            class="m-icon-btn"
            aria-label="全局搜索"
            @click="store.openSearch()"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <line x1="16.6" y1="16.6" x2="21" y2="21" />
            </svg>
          </button>
          <button
            type="button"
            class="m-icon-btn"
            aria-label="一键复制邮箱"
            @click="store.copyEmail(PROFILE.workEmail)"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <polyline points="3 7 12 13 21 7" />
            </svg>
          </button>
        </div>
      </div>

      <!-- 正在做绿灯脉搏胶囊 -->
      <button
        type="button"
        class="m-live-pill"
        @click="store.openProject(currentLive.projectId)"
      >
        <i class="lamp" aria-hidden="true"></i>
        <span class="k">正在做</span>
        <span class="v">{{ currentLive.name }}</span>
        <span class="arr" aria-hidden="true">›</span>
      </button>
    </header>

    <!-- 4 个一级 Tab 内容 -->
    <main class="m-main">
      <MobileHomeTab v-if="store.state.mobileTab === 'home'" />
      <MobileMapTab v-else-if="store.state.mobileTab === 'map'" />
      <MobileProjectsTab v-else-if="store.state.mobileTab === 'projects'" />
      <MobileResumeTab v-else />
    </main>

    <!-- 底部固定原生 TabBar -->
    <nav class="m-tabbar" role="tablist" aria-label="主导航">
      <button
        v-for="t in tabs"
        :key="t.id"
        type="button"
        role="tab"
        :aria-selected="store.state.mobileTab === t.id"
        :class="{ on: store.state.mobileTab === t.id }"
        @click="switchTab(t.id)"
      >
        <!-- 精选 icon -->
        <svg v-if="t.id === 'home'" viewBox="0 0 24 24" aria-hidden="true">
          <polygon points="12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.7 5.8 21 7 14.1 2 9.3 8.9 8.3 12 2" />
        </svg>
        <!-- 星图 icon -->
        <svg v-else-if="t.id === 'map'" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="3" />
          <circle cx="5" cy="6" r="2" />
          <circle cx="19" cy="6" r="2" />
          <circle cx="6" cy="19" r="2" />
          <circle cx="19" cy="18" r="2" />
          <line x1="9.7" y1="10.2" x2="6.6" y2="7.4" />
          <line x1="14.3" y1="10.2" x2="17.4" y2="7.4" />
          <line x1="10" y1="14.2" x2="7.4" y2="17.4" />
          <line x1="14.3" y1="13.8" x2="17.4" y2="16.6" />
        </svg>
        <!-- 项目 icon -->
        <svg v-else-if="t.id === 'projects'" viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3" y="4" width="7" height="7" rx="1.5" />
          <rect x="14" y="4" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
        <!-- 简历 icon -->
        <svg v-else viewBox="0 0 24 24" aria-hidden="true">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="8" y1="13" x2="16" y2="13" />
          <line x1="8" y1="17" x2="13" y2="17" />
        </svg>
        <span>{{ t.label }}</span>
      </button>
    </nav>

    <!-- 移动端 Bottom Sheet -->
    <MobileBottomSheet />
  </div>
</template>
