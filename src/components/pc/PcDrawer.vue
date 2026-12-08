<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { usePortfolioStore } from '../../composables/usePortfolioStore'
import ProjectDetailBody from '../common/ProjectDetailBody.vue'
import AboutBody from '../common/AboutBody.vue'

const store = usePortfolioStore()
const bodyEl = ref<HTMLElement | null>(null)

const isOpen = computed(() => Boolean(store.activeProject.value) || store.state.aboutOpen)
const adjacent = computed(() =>
  store.activeProject.value ? store.getAdjacentProjects(store.activeProject.value.id) : { prev: null, next: null }
)

const breadcrumb = computed(() => {
  if (store.activeProject.value) return `~/projects/${store.activeProject.value.id}.md`
  if (store.state.aboutOpen) return '~/about-me.md'
  return '~/README.md'
})

watch(
  () => [store.state.activeProjectId, store.state.aboutOpen],
  () => {
    if (bodyEl.value) {
      bodyEl.value.scrollTop = 0
    }
  }
)

function closeDrawer() {
  store.closeProject()
  store.closeAbout()
}

function goResume() {
  store.closeAbout()
  store.setPcView('resume')
}
</script>

<template>
  <div class="pc-drawer-mask" :class="{ open: isOpen }" @click="closeDrawer" aria-hidden="true"></div>

  <aside
    class="pc-drawer"
    :class="{ open: isOpen }"
    role="dialog"
    :aria-hidden="!isOpen"
    :aria-label="store.activeProject.value ? store.activeProject.value.name : '关于我 · 自述'"
  >
    <header class="pc-drawer__top">
      <span class="path">{{ breadcrumb }}</span>
      <template v-if="store.activeProject.value && adjacent.prev && adjacent.next">
        <button
          type="button"
          title="上一个项目"
          @click="store.openProject(adjacent.prev.id)"
        >
          ← 上一篇
        </button>
        <button
          type="button"
          title="下一个项目"
          @click="store.openProject(adjacent.next.id)"
        >
          下一篇 →
        </button>
      </template>
      <button type="button" class="close-btn" aria-label="关闭抽屉" @click="closeDrawer">×</button>
    </header>

    <div ref="bodyEl" class="pc-drawer__body">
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

      <nav
        v-if="store.activeProject.value && adjacent.prev && adjacent.next"
        class="pc-drawer__pn"
        aria-label="上下篇项目切换"
      >
        <button type="button" @click="store.openProject(adjacent.prev.id)">
          <small>← 上一篇</small>
          <span>{{ adjacent.prev.name }}</span>
        </button>
        <button type="button" @click="store.openProject(adjacent.next.id)">
          <small>下一篇 →</small>
          <span>{{ adjacent.next.name }}</span>
        </button>
      </nav>
    </div>
  </aside>
</template>
