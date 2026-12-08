<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { usePortfolioStore } from '../../composables/usePortfolioStore'
import ProjectDetailBody from '../common/ProjectDetailBody.vue'
import AboutBody from '../common/AboutBody.vue'

const store = usePortfolioStore()
const bodyEl = ref<HTMLElement | null>(null)
const dragOffsetY = ref(0)
let dragStartY = 0
let dragging = false

const isOpen = computed(() => Boolean(store.activeProject.value) || store.state.aboutOpen)
const adjacent = computed(() =>
  store.activeProject.value ? store.getAdjacentProjects(store.activeProject.value.id) : { prev: null, next: null }
)

const breadcrumb = computed(() => {
  if (store.activeProject.value) return `~/projects/${store.activeProject.value.id}.md`
  if (store.state.aboutOpen) return '~/about-me.md'
  return ''
})

watch(
  () => [store.state.activeProjectId, store.state.aboutOpen],
  () => {
    dragOffsetY.value = 0
    if (bodyEl.value) bodyEl.value.scrollTop = 0
  }
)

function closeSheet() {
  dragOffsetY.value = 0
  store.closeProject()
  store.closeAbout()
}

function goResume() {
  store.closeAbout()
  store.setMobileTab('resume')
}

function onHandleDown(e: PointerEvent) {
  dragging = true
  dragStartY = e.clientY
  ;(e.currentTarget as Element)?.setPointerCapture?.(e.pointerId)
}

function onHandleMove(e: PointerEvent) {
  if (!dragging) return
  const dy = e.clientY - dragStartY
  dragOffsetY.value = dy > 0 ? dy : 0
}

function onHandleUp() {
  if (!dragging) return
  dragging = false
  if (dragOffsetY.value > 110) {
    closeSheet()
  } else {
    dragOffsetY.value = 0
  }
}
</script>

<template>
  <div class="m-sheet-mask" :class="{ open: isOpen }" @click="closeSheet" aria-hidden="true"></div>

  <section
    class="m-sheet"
    :class="{ open: isOpen }"
    :style="dragOffsetY > 0 ? { transform: `translateY(${dragOffsetY}px)`, transition: 'none' } : undefined"
    role="dialog"
    aria-modal="true"
    :aria-hidden="!isOpen"
    :aria-label="store.activeProject.value ? store.activeProject.value.name : '关于我 · 自述'"
  >
    <div
      class="m-sheet__handle-bar"
      @pointerdown="onHandleDown"
      @pointermove="onHandleMove"
      @pointerup="onHandleUp"
      @pointercancel="onHandleUp"
    >
      <span class="m-sheet__grabber" aria-hidden="true"></span>
      <div class="m-sheet__top">
        <span class="path">{{ breadcrumb }}</span>
        <button type="button" class="close" aria-label="关闭弹窗" @click.stop="closeSheet">×</button>
      </div>
    </div>

    <div ref="bodyEl" class="m-sheet__body">
      <ProjectDetailBody
        v-if="store.activeProject.value"
        :project="store.activeProject.value"
        @open="store.openProject"
      />
      <AboutBody
        v-else-if="store.state.aboutOpen"
        @open-project="store.openProject"
        @go-resume="goResume"
      />
    </div>

    <footer
      v-if="store.activeProject.value && adjacent.prev && adjacent.next"
      class="m-sheet__foot"
    >
      <button type="button" @click="store.openProject(adjacent.prev.id)">
        ← {{ adjacent.prev.shortName }}
      </button>
      <button type="button" @click="store.openProject(adjacent.next.id)">
        {{ adjacent.next.shortName }} →
      </button>
    </footer>
  </section>
</template>
