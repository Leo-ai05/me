<script setup lang="ts">
import { ref } from 'vue'
import { avatarUrl } from '../../assets/avatar'
import { PROFILE, FLAGSHIP_PROJECTS, CAPABILITIES, TRACKS, getProjectsByTrack } from '../../data'
import { usePortfolioStore } from '../../composables/usePortfolioStore'

const store = usePortfolioStore()
const openFlagshipId = ref<string>(FLAGSHIP_PROJECTS[0].id)

const nonFlagshipByTrack = TRACKS.map((track) => ({
  track,
  items: getProjectsByTrack(track.id).filter((p) => !p.flagshipRank)
}))

function toggleFlagship(id: string) {
  openFlagshipId.value = openFlagshipId.value === id ? '' : id
}
</script>

<template>
  <div class="m-resume">
    <!-- 个人概览卡 -->
    <section class="m-card">
      <div class="m-res-hero">
        <img :src="avatarUrl" alt="朱胜武头像" width="56" height="56" />
        <div>
          <h1>{{ PROFILE.name }}</h1>
          <p>{{ PROFILE.title }}</p>
        </div>
      </div>

      <div class="m-res-meta">
        <span>{{ PROFILE.company }}</span>
        <span>{{ PROFILE.department }}</span>
        <span>{{ PROFILE.city }} · {{ PROFILE.education }}</span>
        <span>{{ PROFILE.experienceSummary }}</span>
        <a :href="`mailto:${PROFILE.workEmail}`">{{ PROFILE.workEmail }}</a>
        <a :href="PROFILE.githubUrl" target="_blank" rel="noopener">GitHub @{{ PROFILE.handle }} ↗</a>
      </div>

      <p class="m-res-summary">{{ PROFILE.summary }}</p>
    </section>

    <!-- 荣誉奖章卡 -->
    <section class="m-card">
      <h2>关键荣誉与认证</h2>
      <ul class="m-hon-list">
        <li v-for="h in PROFILE.honors" :key="h.title">
          <small>{{ h.date }}</small>
          <b>{{ h.title }}</b>
          <p>{{ h.detail }}</p>
        </li>
      </ul>
    </section>

    <!-- 竖向职业履历时间轴 -->
    <section class="m-card">
      <h2>工作经历</h2>
      <div class="m-exp-list">
        <article v-for="exp in PROFILE.experiences" :key="exp.company" class="m-exp-item">
          <span class="when">{{ exp.period }}</span>
          <h3>
            {{ exp.company }}
            <template v-if="exp.department"> · {{ exp.department }}</template>
          </h3>
          <p class="role">{{ exp.role }}</p>
          <ul>
            <li v-for="(item, idx) in exp.highlights" :key="idx">{{ item }}</li>
          </ul>
        </article>
      </div>
    </section>

    <!-- 6 大旗舰摘要手风琴 -->
    <section class="m-card">
      <h2>6 大旗舰项目摘要</h2>
      <div class="m-res-acc">
        <div
          v-for="proj in FLAGSHIP_PROJECTS"
          :key="proj.id"
          class="m-res-acc-item"
          :class="`t-${proj.track}`"
        >
          <button
            type="button"
            class="m-res-acc-btn"
            :aria-expanded="openFlagshipId === proj.id"
            @click="toggleFlagship(proj.id)"
          >
            <div>
              <b>#{{ proj.flagshipRank }} {{ proj.name }}</b>
              <small>{{ proj.heroMetric.value }} · {{ proj.period }}</small>
            </div>
            <span>{{ openFlagshipId === proj.id ? '▲' : '▼' }}</span>
          </button>

          <div v-if="openFlagshipId === proj.id" class="m-res-acc-body">
            <p style="font-weight: 600; margin-bottom: 4px">{{ proj.role }}</p>
            <p>{{ proj.tagline }}</p>
            <button type="button" class="open-full" @click="store.openProject(proj.id)">
              打开完整档案（含来源与决策）→
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- 其它 19 个项目索引 -->
    <section class="m-card">
      <h2>其它 19 个项目索引</h2>
      <div v-for="grp in nonFlagshipByTrack" :key="grp.track.id" style="margin-bottom: 10px">
        <h3 style="font-size: 13px; font-weight: 800; margin-bottom: 5px">
          {{ grp.track.name }}（{{ grp.items.length }}）
        </h3>
        <div style="display: flex; flex-wrap: wrap; gap: 6px">
          <button
            v-for="item in grp.items"
            :key="item.id"
            type="button"
            style="padding: 5px 10px; border-radius: 8px; border: 1px solid var(--line); background: var(--soft); font-size: 12.5px; font-weight: 600"
            @click="store.openProject(item.id)"
          >
            {{ item.shortName }}
          </button>
        </div>
      </div>
    </section>

    <!-- 10 项核心能力熟练度条 -->
    <section class="m-card">
      <h2>核心能力矩阵（10 项）</h2>
      <div class="m-skill-bars">
        <div v-for="cap in CAPABILITIES" :key="cap.id" class="m-skill-row">
          <div class="t">
            <b>{{ cap.name }}</b>
            <span>{{ cap.levelLabel }} · {{ cap.flagshipIds.length + cap.otherIds.length }} 项实证</span>
          </div>
          <div class="bar" aria-hidden="true">
            <i :style="{ width: `${(cap.level / 4) * 100}%` }"></i>
          </div>
          <p>{{ cap.description }}</p>
        </div>
      </div>
    </section>

    <!-- 底部固定浮条：复制邮箱 + 打印/导出 PDF -->
    <div class="m-res-float no-print">
      <button type="button" class="sec" @click="store.copyEmail(PROFILE.workEmail)">
        复制邮箱
      </button>
      <button type="button" class="pri" @click="store.triggerPrintResume()">
        打印 / 导出 PDF
      </button>
    </div>
  </div>
</template>
