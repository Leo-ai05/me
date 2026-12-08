<script setup lang="ts">
import { ref } from 'vue'
import { PROFILE, FLAGSHIP_PROJECTS, TRACK_MAP, PROJECT_MAP } from '../../data'
import { usePortfolioStore } from '../../composables/usePortfolioStore'
import FlagshipMicroChart from '../common/FlagshipMicroChart.vue'

const store = usePortfolioStore()
const carouselEl = ref<HTMLElement | null>(null)
const carouselIndex = ref(0)
const openEvoId = ref<string>(PROFILE.evolution[PROFILE.evolution.length - 1].id)

const kpiColors = ['t-ai-biz', 't-ai-biz', 't-methodology', 't-personal']

function onCarouselScroll() {
  const el = carouselEl.value
  if (!el) return
  const cardWidth = el.clientWidth * 0.84 + 11
  if (cardWidth <= 0) return
  const idx = Math.round(el.scrollLeft / cardWidth)
  carouselIndex.value = Math.max(0, Math.min(FLAGSHIP_PROJECTS.length - 1, idx))
}

function toggleEvo(id: string) {
  openEvoId.value = openEvoId.value === id ? '' : id
}
</script>

<template>
  <div>
    <!-- 一句话主张 -->
    <p class="m-manifesto">「{{ PROFILE.manifesto }}」</p>

    <!-- 核心战绩 2×2 高冲击 KPI 卡片 -->
    <section class="m-sec" aria-label="核心战绩">
      <div class="m-sec__hd">
        <h2><i>01</i>核心战绩</h2>
        <span>全部可溯源 · 点击直达</span>
      </div>
      <div class="m-kpi-grid">
        <button
          v-for="(kpi, idx) in PROFILE.topKpis"
          :key="kpi.projectId"
          type="button"
          class="m-kpi"
          :class="kpiColors[idx]"
          @click="store.openProject(kpi.projectId)"
        >
          <span class="u">{{ kpi.unit }}</span>
          <b>{{ kpi.value }}</b>
          <p>{{ kpi.label }}</p>
        </button>
      </div>
    </section>

    <!-- 旗舰 Top 6 横向滑动大卡片轮播 -->
    <section class="m-sec" style="padding-left: 0; padding-right: 0" aria-label="旗舰项目轮播">
      <div class="m-sec__hd" style="padding: 0 14px">
        <h2><i>02</i>旗舰 Top 6</h2>
        <button type="button" @click="store.setMobileTab('projects')">查看全部 26 项 →</button>
      </div>

      <div ref="carouselEl" class="m-carousel" @scroll.passive="onCarouselScroll">
        <article
          v-for="proj in FLAGSHIP_PROJECTS"
          :key="proj.id"
          class="m-fl-card"
          :class="`t-${proj.track}`"
          @click="store.openProject(proj.id)"
        >
          <div class="m-fl-card__top">
            <span class="rk">旗舰 #{{ proj.flagshipRank }}</span>
            <span>{{ TRACK_MAP[proj.track].shortName }}</span>
            <span>· {{ proj.period }}</span>
            <i v-if="!store.isVisited(proj.id)" class="unread" aria-label="未读"></i>
            <span v-else class="seen-tag">已看</span>
          </div>

          <div class="m-fl-card__head">
            <h3>{{ proj.name }}</h3>
            <div class="m-fl-card__viz">
              <FlagshipMicroChart :project-id="proj.id" />
            </div>
          </div>

          <div class="m-fl-card__big">
            <b>{{ proj.heroMetric.value }}</b>
            <span>{{ proj.heroMetric.label }}</span>
          </div>

          <ul class="m-fl-card__pts">
            <li v-for="(m, idx) in proj.metrics.slice(1, 3)" :key="idx">
              <strong>{{ m.value }}</strong> · {{ m.label }}
            </li>
          </ul>

          <div class="m-fl-card__foot">
            <span>查看完整档案与关键判断</span>
            <span>→</span>
          </div>
        </article>
      </div>

      <div class="m-dots" aria-hidden="true">
        <i v-for="(_, idx) in FLAGSHIP_PROJECTS" :key="idx" :class="{ on: idx === carouselIndex }"></i>
      </div>
    </section>

    <!-- 正在运行 3 项绿灯动态卡 -->
    <section class="m-sec" aria-label="正在运行">
      <div class="m-sec__hd">
        <h2><i>03</i>正在运行</h2>
        <span>更新于 {{ PROFILE.updatedAt }}</span>
      </div>
      <div class="m-live-list">
        <button
          v-for="live in PROFILE.liveNow"
          :key="live.projectId"
          type="button"
          class="m-live-card"
          :class="`t-${live.track}`"
          @click="store.openProject(live.projectId)"
        >
          <i class="lamp" aria-hidden="true"></i>
          <div style="min-width: 0">
            <b>{{ live.name }}</b>
            <small>{{ live.status }}</small>
          </div>
          <em>{{ live.since }}</em>
        </button>
      </div>
    </section>

    <!-- AI 产品化 6 阶段演进手风琴 -->
    <section class="m-sec" aria-label="AI 产品化 6 阶段演进">
      <div class="m-sec__hd">
        <h2><i>04</i>AI 产品化 6 阶段演进</h2>
        <span>点击展开代表项目</span>
      </div>
      <div class="m-evo-list">
        <div
          v-for="st in PROFILE.evolution"
          :key="st.id"
          class="m-evo-item"
          :class="{ open: openEvoId === st.id }"
        >
          <button
            type="button"
            class="m-evo-btn"
            :aria-expanded="openEvoId === st.id"
            @click="toggleEvo(st.id)"
          >
            <span class="step">{{ st.step }}</span>
            <span class="title">
              <b>{{ st.title }}</b>
              <small>{{ st.period }}</small>
            </span>
            <span class="chev">{{ openEvoId === st.id ? '▲' : '▼' }}</span>
          </button>
          <div v-if="openEvoId === st.id" class="m-evo-body">
            <p>{{ st.summary }}</p>
            <p class="ms">关键成果：{{ st.milestone }}</p>
            <div class="links">
              <button
                v-for="pid in st.projectIds"
                :key="pid"
                type="button"
                :class="`t-${PROJECT_MAP[pid]?.track ?? 'ai-biz'}`"
                @click="store.openProject(pid)"
              >
                {{ PROJECT_MAP[pid]?.shortName }} →
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 精选职业里程碑时间轴 -->
    <section class="m-sec" style="padding-bottom: 20px" aria-label="精选职业里程碑">
      <div class="m-sec__hd">
        <h2><i>05</i>关键里程碑（2021–2026）</h2>
        <span>点按直达项目</span>
      </div>
      <div class="m-timeline">
        <ul>
          <li v-for="(item, idx) in PROFILE.ticker.slice(0, 10)" :key="idx">
            <button type="button" @click="item.projectId && store.openProject(item.projectId)">
              <time>{{ item.date }}</time>
              <p>{{ item.text }}</p>
            </button>
          </li>
        </ul>
      </div>
    </section>
  </div>
</template>
