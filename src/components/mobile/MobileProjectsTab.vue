<script setup lang="ts">
import { computed } from 'vue'
import {
  PROJECTS,
  TRACKS,
  TRACK_MAP,
  CAPABILITIES,
  getProjectsByTrack,
  getCapabilityProjectIds
} from '../../data'
import { usePortfolioStore } from '../../composables/usePortfolioStore'

const store = usePortfolioStore()

const filteredProjects = computed(() => {
  let list = PROJECTS
  if (store.state.selectedTrack) {
    list = list.filter((p) => p.track === store.state.selectedTrack)
  }
  if (store.state.selectedCapabilityId) {
    const capSet = getCapabilityProjectIds(store.state.selectedCapabilityId)
    list = list.filter((p) => capSet.has(p.id))
  }
  return list
})
</script>

<template>
  <div>
    <!-- 顶部探索成就条 -->
    <div class="m-xp-card">
      <div class="m-xp-top">
        <b>
          已探索项目 <em>{{ store.visitedCount.value }} / {{ store.totalCount }}</em>
        </b>
        <button type="button" class="rand-btn" @click="store.openRandomUnvisited()">
          随机抽一个
        </button>
      </div>
      <div class="m-xp-bar" aria-hidden="true">
        <i :style="{ width: `${store.visitedPercent.value}%` }"></i>
      </div>
    </div>

    <!-- 横向滑动赛道筛选药丸 -->
    <div class="m-pills" role="tablist" aria-label="赛道筛选">
      <button
        type="button"
        class="m-pill"
        :class="{ on: store.state.selectedTrack === null }"
        @click="store.setSelectedTrack(null)"
      >
        全部 ({{ PROJECTS.length }})
      </button>
      <button
        v-for="t in TRACKS"
        :key="t.id"
        type="button"
        class="m-pill"
        :class="{ on: store.state.selectedTrack === t.id }"
        @click="store.setSelectedTrack(store.state.selectedTrack === t.id ? null : t.id)"
      >
        {{ t.shortName }} ({{ getProjectsByTrack(t.id).length }})
      </button>
    </div>

    <!-- 横向滑动能力标签二次筛选 -->
    <div class="m-pills" aria-label="能力二次筛选">
      <button
        v-for="cap in CAPABILITIES"
        :key="cap.id"
        type="button"
        class="m-pill m-pill--cap"
        :class="{ on: store.state.selectedCapabilityId === cap.id }"
        @click="store.setSelectedCapability(cap.id)"
      >
        {{ cap.shortName }}
      </button>
    </div>

    <!-- 移动端精排项目列表卡 -->
    <div class="m-proj-list">
      <button
        v-for="proj in filteredProjects"
        :key="proj.id"
        type="button"
        class="m-proj-card"
        :class="`t-${proj.track}`"
        @click="store.openProject(proj.id)"
      >
        <div class="r1">
          <span v-if="proj.flagshipRank" class="fl-tag">旗舰 #{{ proj.flagshipRank }}</span>
          <span>{{ TRACK_MAP[proj.track].shortName }}</span>
          <span>· {{ proj.period }}</span>
          <i v-if="!store.isVisited(proj.id)" class="u-dot" aria-label="未读"></i>
        </div>
        <h3>{{ proj.name }}</h3>
        <p>{{ proj.tagline }}</p>
        <div class="met-row">
          <span class="met-pill">
            <b>{{ proj.heroMetric.value }}</b>
            <span>{{ proj.heroMetric.label }}</span>
          </span>
        </div>
      </button>

      <div
        v-if="filteredProjects.length === 0"
        class="m-card"
        style="text-align: center; color: var(--mute); font-size: 13.5px"
      >
        当前赛道与能力组合暂无匹配项目，
        <button
          type="button"
          style="color: var(--accent); font-weight: 700; text-decoration: underline"
          @click="store.setSelectedTrack(null); store.setSelectedCapability(null)"
        >
          重置筛选
        </button>
      </div>
    </div>
  </div>
</template>
