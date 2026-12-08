<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue'
import { PROJECTS, PROFILE, TRACK_MAP } from '../../data'
import { usePortfolioStore } from '../../composables/usePortfolioStore'

const store = usePortfolioStore()
const query = ref('')
const activeIndex = ref(0)
const inputEl = ref<HTMLInputElement | null>(null)

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return PROJECTS
  const tokens = q.split(/\s+/).filter(Boolean)
  return PROJECTS.filter((p) => {
    const haystack = [
      p.name,
      p.shortName,
      p.tagline,
      p.role,
      TRACK_MAP[p.track].name,
      p.heroMetric.value,
      p.heroMetric.label,
      ...p.tags,
      ...p.metrics.map((m) => `${m.value} ${m.label} ${m.source}`),
      ...p.background,
      ...p.outcomes
    ]
      .join(' ')
      .toLowerCase()
    return tokens.every((tk) => haystack.includes(tk))
  })
})

watch(
  () => store.state.searchOpen,
  (open) => {
    if (open) {
      activeIndex.value = 0
      nextTick(() => inputEl.value?.focus())
    } else {
      query.value = ''
    }
  }
)

watch(query, () => {
  activeIndex.value = 0
})

function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (ch) => {
    const map: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }
    return map[ch] || ch
  })
}

function highlight(text: string): string {
  const safe = escapeHtml(text)
  const q = query.value.trim()
  if (!q) return safe
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return safe.replace(new RegExp(`(${escaped})`, 'gi'), '<mark>$1</mark>')
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    e.preventDefault()
    store.closeSearch()
    return
  }
  if (e.key === 'ArrowDown') {
    e.preventDefault()
    if (filtered.value.length > 0) {
      activeIndex.value = (activeIndex.value + 1) % filtered.value.length
    }
    return
  }
  if (e.key === 'ArrowUp') {
    e.preventDefault()
    if (filtered.value.length > 0) {
      activeIndex.value = (activeIndex.value - 1 + filtered.value.length) % filtered.value.length
    }
    return
  }
  if (e.key === 'Enter') {
    e.preventDefault()
    const picked = filtered.value[activeIndex.value]
    if (picked) {
      store.openProject(picked.id)
    }
  }
}

function pickKeyword(kw: string) {
  query.value = query.value === kw ? '' : kw
  nextTick(() => inputEl.value?.focus())
}
</script>

<template>
  <div
    v-if="store.state.searchOpen"
    class="pf-search"
    :class="{ 'is-mobile': store.isMobile.value }"
    role="dialog"
    aria-modal="true"
    aria-label="全局项目搜索"
    @click.self="store.closeSearch()"
  >
    <div class="pf-search__box" @keydown="onKeydown">
      <div class="pf-search__in">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <line x1="16.6" y1="16.6" x2="21" y2="21" />
        </svg>
        <input
          ref="inputEl"
          v-model="query"
          type="search"
          placeholder="搜索 25 个项目、指标、痛点、技术或方法标签…"
          aria-label="搜索项目"
        />
        <button v-if="store.isMobile.value" type="button" class="cancel-btn" @click="store.closeSearch()">
          关闭
        </button>
        <kbd v-else>Esc</kbd>
      </div>

      <div class="pf-search__hot" aria-label="热门关键词">
        <span>热门</span>
        <button
          v-for="kw in PROFILE.hotKeywords"
          :key="kw"
          type="button"
          :class="{ active: query.trim() === kw }"
          @click="pickKeyword(kw)"
        >
          {{ kw }}
        </button>
      </div>

      <ul v-if="filtered.length > 0" class="pf-search__list" role="listbox">
        <li
          v-for="(item, idx) in filtered"
          :key="item.id"
          class="pf-search__o"
          :class="[`t-${item.track}`, { on: idx === activeIndex }]"
          role="option"
          :aria-selected="idx === activeIndex"
          @mouseenter="activeIndex = idx"
          @click="store.openProject(item.id)"
        >
          <span class="dot" aria-hidden="true"></span>
          <span class="t">
            <b v-html="highlight(item.name)"></b>
            <small v-html="highlight(item.tagline)"></small>
          </span>
          <span v-if="!store.isMobile.value" class="m">
            <b>{{ item.heroMetric.value }}</b>
            {{ TRACK_MAP[item.track].shortName }}
          </span>
        </li>
      </ul>
      <p v-else class="pf-search__none">
        未找到匹配「{{ query }}」的项目档案，试试点击上方热门关键词。
      </p>

      <div v-if="!store.isMobile.value" class="pf-search__ft">
        <span><kbd>↑</kbd><kbd>↓</kbd>切换</span>
        <span><kbd>Enter</kbd>打开档案</span>
        <span><kbd>Esc</kbd>关闭</span>
        <span>共 {{ filtered.length }} / {{ PROJECTS.length }} 个项目</span>
      </div>
    </div>
  </div>
</template>
