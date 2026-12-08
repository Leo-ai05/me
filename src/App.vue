<script setup lang="ts">
import { onMounted, onBeforeUnmount } from 'vue'
import { initPortfolioStore, usePortfolioStore } from './composables/usePortfolioStore'
import PcApp from './components/pc/PcApp.vue'
import PcResumeView from './components/pc/PcResumeView.vue'
import MobileApp from './components/mobile/MobileApp.vue'
import SearchModal from './components/common/SearchModal.vue'

initPortfolioStore()
const store = usePortfolioStore()

function isTypingTarget(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false
  const tag = el.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable
}

function onGlobalKeydown(e: KeyboardEvent) {
  // Ctrl+K / Cmd+K 打开或关闭全局搜索
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    if (store.state.searchOpen) {
      store.closeSearch()
    } else {
      store.openSearch()
    }
    return
  }

  // '/' 打开搜索（非输入态）
  if (e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey && !isTypingTarget(e.target)) {
    e.preventDefault()
    store.openSearch()
    return
  }

  // Esc 关闭弹层
  if (e.key === 'Escape') {
    if (store.state.searchOpen) {
      store.closeSearch()
    } else if (store.state.activeProjectId || store.state.aboutOpen) {
      store.closeAllOverlays()
    }
  }
}

onMounted(() => {
  window.addEventListener('keydown', onGlobalKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onGlobalKeydown)
})
</script>

<template>
  <div class="pf-root">
    <!-- 响应式双架构：<900px 渲染原生 App 级移动端 UI；>=900px 渲染桌面端双引擎工作台 -->
    <MobileApp v-if="store.isMobile.value" />
    <PcApp v-else />

    <!-- 移动端触发打印时，自动切换为 A4 优雅纸面排版输出 -->
    <div v-if="store.isMobile.value" class="print-only-sheet">
      <PcResumeView print-only />
    </div>

    <!-- 全局搜索弹窗（PC Spotlight / Mobile 全屏搜索） -->
    <SearchModal />

    <!-- 全局轻提示 Toast -->
    <p class="pf-toast no-print" :class="{ show: store.state.toastVisible }" role="status" aria-live="polite">
      {{ store.state.toastMessage }}
    </p>
  </div>
</template>
