<script setup lang="ts">
import { ref, computed } from 'vue'
import { avatarUrl } from '../../assets/avatar'
import {
  PROFILE,
  PROJECTS,
  PROJECT_MAP,
  FLAGSHIP_PROJECTS,
  TRACKS,
  TRACK_MAP,
  CAPABILITIES,
  PARALLEL_HISTOGRAM,
  MAX_PARALLEL_COUNT,
  PEAK_PARALLEL_BUCKET,
  getProjectsByTrack,
  getCapabilityProjectIds,
  type MonthParallelBucket
} from '../../data'
import { usePortfolioStore } from '../../composables/usePortfolioStore'
import FlagshipMicroChart from '../common/FlagshipMicroChart.vue'

const store = usePortfolioStore()

// 03 能力矩阵悬停与锁定联动
const hoveredCapId = ref<string | null>(null)
const activeCapId = computed(() => hoveredCapId.value || store.state.selectedCapabilityId)
const highlightedProjectIds = computed(() =>
  activeCapId.value ? getCapabilityProjectIds(activeCapId.value) : null
)
const activeCapObj = computed(() =>
  activeCapId.value ? CAPABILITIES.find((c) => c.id === activeCapId.value) ?? null : null
)

// 05 并行度直方图交互（2022-11 ~ 2026-12 共 50 个月）
const hoveredBucket = ref<MonthParallelBucket | null>(null)
const lockedBucket = ref<MonthParallelBucket | null>(null)
const displayBucket = computed(() => hoveredBucket.value || lockedBucket.value)

function toggleLockBucket(bucket: MonthParallelBucket) {
  lockedBucket.value = lockedBucket.value?.ym === bucket.ym ? null : bucket
}

// 06 演进 6 阶段选择（默认展示当前最新第 6 阶段）
const activeStageIndex = ref(PROFILE.evolution.length - 1)
const activeStage = computed(() => PROFILE.evolution[activeStageIndex.value])
const evoShortLabels = ['单点问答', 'AI 中台', '企微底座', 'SDD 工程', 'FT 超级组', '多智能体']

// 动态条暂停
const tickerPaused = ref(false)

// 当前顶栏绿灯正在做
const liveFeatured = PROFILE.liveNow[0]

function countVisitedInTrack(trackId: (typeof TRACKS)[number]['id']) {
  return getProjectsByTrack(trackId).filter((p) => store.isVisited(p.id)).length
}

function getBucketProjects(bucket: MonthParallelBucket) {
  return bucket.projectIds.map((id) => PROJECT_MAP[id]).filter(Boolean)
}
</script>

<template>
  <div class="pc-list theme-list">
    <main class="deck" :class="{ dim: Boolean(highlightedProjectIds) }">
      <!-- 01 顶部身份条 -->
      <header class="pn id" aria-label="身份与导航">
        <div class="who">
          <button
            type="button"
            class="av"
            aria-label="朱胜武插画头像，打开关于我自述"
            @click="store.openAbout()"
          >
            <img :src="avatarUrl" alt="" width="42" height="42" />
          </button>
          <div class="txt">
            <h1>{{ PROFILE.name }}</h1>
            <p>{{ PROFILE.shortTitle }} · {{ PROFILE.experienceSummary }}</p>
          </div>
        </div>

        <div class="now">
          <i class="lamp" aria-hidden="true"></i>
          <span class="k">正在做</span>
          <button type="button" class="now-b" @click="store.openProject(liveFeatured.projectId)">
            {{ liveFeatured.name }}
          </button>
          <span class="st">{{ liveFeatured.status }}</span>
        </div>

        <div class="stat up">
          <small>最近更新</small>
          <b>{{ PROFILE.updatedAt }}</b>
        </div>

        <div class="stat xp">
          <small>已探索项目</small>
          <b>{{ store.visitedCount.value }}<em> / {{ store.totalCount }}</em></b>
          <span class="bar"><i :style="{ width: `${store.visitedPercent.value}%` }"></i></span>
        </div>

        <div class="ct">
          <button type="button" @click="store.setPcView('resume')">简历</button>
          <button type="button" :title="PROFILE.workEmail" @click="store.copyEmail(PROFILE.workEmail)">
            复制邮箱
          </button>
          <button type="button" @click="store.openAbout()">自述</button>
          <a :href="PROFILE.githubUrl" target="_blank" rel="noopener">GitHub ↗</a>
        </div>

        <button
          type="button"
          class="sk"
          aria-keyshortcuts="/ Meta+K Control+K"
          @click="store.openSearch()"
        >
          <span>搜索</span>
          <kbd>/</kbd>
        </button>

        <div class="pf-switch sw" role="group" aria-label="切换视图">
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
      </header>

      <!-- 02 旗舰项目 Top 6（3×2 精密网格） -->
      <section class="pn fl" aria-labelledby="pc-fl-h">
        <div class="hd">
          <span class="no">02</span>
          <h2 id="pc-fl-h">旗舰项目 Top 6</h2>
          <p>悬停展开更多实证指标 · 点击打开档案 · 蓝点 = 尚未阅读</p>
        </div>

        <div class="fls">
          <button
            v-for="proj in FLAGSHIP_PROJECTS"
            :key="proj.id"
            type="button"
            class="fc"
            :class="[
              `t-${proj.track}`,
              {
                seen: store.isVisited(proj.id),
                lit: highlightedProjectIds ? highlightedProjectIds.has(proj.id) : false,
                on: store.state.activeProjectId === proj.id
              }
            ]"
            @click="store.openProject(proj.id)"
          >
            <span class="top">
              <span class="rk">#{{ proj.flagshipRank }}</span>
              <span>{{ TRACK_MAP[proj.track].shortName }}</span>
              <span>· {{ proj.period }}</span>
              <i class="u" aria-hidden="true"></i>
            </span>

            <FlagshipMicroChart :project-id="proj.id" />

            <span class="h3">{{ proj.shortName }}</span>
            <span class="pt">{{ proj.tagline }}</span>

            <span class="big">
              <b>{{ proj.heroMetric.value }}</b>
              <span>{{ proj.heroMetric.label }}</span>
            </span>

            <span class="more">
              <span>
                <span class="ul">
                  <span v-for="(m, idx) in proj.metrics.slice(1, 3)" :key="idx" class="li">
                    <b>{{ m.value }}</b>
                    {{ m.label }}
                  </span>
                </span>
              </span>
            </span>
          </button>
        </div>
      </section>

      <!-- 03 能力 × 旗舰证据交互矩阵 -->
      <section class="pn cap" aria-labelledby="pc-cap-h">
        <div class="hd">
          <span class="no">03</span>
          <h2 id="pc-cap-h">能力 × 旗舰证据</h2>
          <p>悬停或点击任意行联动高亮</p>
        </div>

        <div class="mx">
          <table>
            <thead>
              <tr>
                <th colspan="2">能力 · 熟练度</th>
                <th v-for="fl in FLAGSHIP_PROJECTS" :key="fl.id">
                  <button type="button" :title="fl.name" @click="store.openProject(fl.id)">
                    0{{ fl.flagshipRank }}
                  </button>
                </th>
                <th>其它</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="cap in CAPABILITIES"
                :key="cap.id"
                class="r"
                :class="{ on: activeCapId === cap.id }"
                tabindex="0"
                :title="cap.description"
                @mouseenter="hoveredCapId = cap.id"
                @mouseleave="hoveredCapId = null"
                @click="store.setSelectedCapability(cap.id)"
                @keydown.enter.prevent="store.setSelectedCapability(cap.id)"
              >
                <td class="nm">{{ cap.name }}</td>
                <td class="lvc">
                  <span class="lv" role="img" :aria-label="cap.levelLabel">
                    <i v-for="i in 4" :key="i" :class="{ f: i <= cap.level }"></i>
                  </span>
                </td>
                <td v-for="fl in FLAGSHIP_PROJECTS" :key="fl.id">
                  <span
                    v-if="cap.flagshipIds.includes(fl.id)"
                    class="dot"
                    :class="`t-${fl.track}`"
                    :title="fl.name"
                  ></span>
                </td>
                <td class="oth">+{{ cap.otherIds.length }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="cap-foot">
          <template v-if="activeCapObj">
            <b>{{ activeCapObj.name }}</b>
            <span>覆盖 {{ activeCapObj.flagshipIds.length }} 旗舰 + {{ activeCapObj.otherIds.length }} 支线</span>
            <button
              v-if="store.state.selectedCapabilityId"
              type="button"
              class="clr"
              @click="store.setSelectedCapability(null)"
            >
              取消锁定
            </button>
          </template>
          <template v-else>
            <span>共 10 项核心产品与 AI 能力，点击任一行锁定筛查关联证据</span>
          </template>
        </div>
      </section>

      <!-- 04 全部 26 个项目分组池 -->
      <section class="pn grp" aria-labelledby="pc-grp-h">
        <div class="hd">
          <span class="no">04</span>
          <h2 id="pc-grp-h">全部 {{ PROJECTS.length }} 个项目</h2>
          <p>
            按 4 大赛道分组 ·
            <button type="button" @click="store.openRandomUnvisited()">随机看一个没看过的</button>
          </p>
        </div>

        <div class="gl">
          <div v-for="track in TRACKS" :key="track.id" class="gr" :class="`t-${track.id}`">
            <div class="gn">
              <b>{{ track.name }}</b>
              <small>
                {{ getProjectsByTrack(track.id).length }} 个 · 已看 {{ countVisitedInTrack(track.id) }}
              </small>
            </div>
            <div class="chips">
              <button
                v-for="proj in getProjectsByTrack(track.id)"
                :key="proj.id"
                type="button"
                class="chip"
                :class="[
                  `t-${proj.track}`,
                  {
                    fl: Boolean(proj.flagshipRank),
                    u: !store.isVisited(proj.id),
                    seen: store.isVisited(proj.id),
                    lit: highlightedProjectIds ? highlightedProjectIds.has(proj.id) : false,
                    hot: store.state.activeProjectId === proj.id
                  }
                ]"
                @click="store.openProject(proj.id)"
              >
                <span v-if="proj.flagshipRank" style="margin-right: 4px; color: var(--c)">#{{ proj.flagshipRank }}</span>{{ proj.shortName }}
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- 05 项目并行度月度直方图（2022-11 ~ 2026-12 共 50 个月） -->
      <section class="pn par" aria-labelledby="pc-par-h">
        <div class="hd">
          <span class="no">05</span>
          <h2 id="pc-par-h">项目并行度</h2>
          <p>2022-11 ～ 2026-12（{{ PARALLEL_HISTOGRAM.length }} 个月）</p>
        </div>

        <div class="hist" role="group" aria-label="每月并行推进项目数" @mouseleave="hoveredBucket = null">
          <button
            v-for="bucket in PARALLEL_HISTOGRAM"
            :key="bucket.ym"
            type="button"
            :class="{
              y: bucket.isYearStart,
              on: displayBucket?.ym === bucket.ym
            }"
            :style="{ '--v': Math.max(8, (bucket.count / MAX_PARALLEL_COUNT) * 100) }"
            :aria-label="`${bucket.ym}：${bucket.count} 个项目并行`"
            @mouseenter="hoveredBucket = bucket"
            @focus="hoveredBucket = bucket"
            @click="toggleLockBucket(bucket)"
          ></button>
        </div>

        <div class="hax">
          <span>2022-11</span>
          <span>2023</span>
          <span>2024</span>
          <span>2025</span>
          <span>2026-12</span>
        </div>

        <p class="hcap" aria-live="polite">
          <template v-if="displayBucket">
            <b>{{ displayBucket.ym }}</b> 同时推进 <b>{{ displayBucket.count }}</b> 个项目：
            <span class="hp-list">
              {{ getBucketProjects(displayBucket).slice(0, 6).map((p) => p.shortName).join('、') }}
              <template v-if="displayBucket.count > 6"> 等 {{ displayBucket.count }} 项</template>
            </span>
          </template>
          <template v-else>
            峰值 <b>{{ PEAK_PARALLEL_BUCKET.ym }}</b> 同时推进
            <b>{{ PEAK_PARALLEL_BUCKET.count }}</b> 个项目。悬停或点击任一柱查看当月明细。
          </template>
        </p>
      </section>

      <!-- 06 正在运行 + AI 产品化演进 6 阶段 -->
      <section class="pn live" aria-labelledby="pc-live-h">
        <div class="hd">
          <span class="no">06</span>
          <h2 id="pc-live-h">正在运行 & 演进路径</h2>
          <p>更新于 {{ PROFILE.updatedAt }}</p>
        </div>

        <div class="lv2">
          <div>
            <button
              v-for="live in PROFILE.liveNow"
              :key="live.projectId"
              type="button"
              class="lp"
              :class="`t-${live.track}`"
              @click="store.openProject(live.projectId)"
            >
              <i class="lamp" aria-hidden="true"></i>
              <span style="min-width: 0">
                <b>{{ live.name }}</b>
                <small>{{ live.status }}</small>
              </span>
              <em>{{ live.since }}</em>
            </button>
          </div>

          <div class="evo">
            <p>
              <span>AI 产品化演进 6 阶段</span>
              <span>2023-06 → 2026-12</span>
            </p>
            <div class="steps" role="tablist" aria-label="AI 产品化演进阶段">
              <button
                v-for="(st, idx) in PROFILE.evolution"
                :key="st.id"
                type="button"
                role="tab"
                :aria-selected="idx === activeStageIndex"
                :class="{
                  on: idx === activeStageIndex,
                  cur: idx === PROFILE.evolution.length - 1
                }"
                @click="activeStageIndex = idx"
              >
                {{ evoShortLabels[idx] || st.title }}
              </button>
            </div>
            <p class="note">
              <strong>{{ activeStage.period }} · {{ activeStage.title }}</strong>：{{ activeStage.milestone }}
            </p>
          </div>
        </div>
      </section>

      <!-- 无缝滚动里程碑动态条 -->
      <section class="pn tk" :class="{ paused: tickerPaused }" aria-label="2019 至 2026 关键里程碑动态">
        <span class="lb"><i class="lamp" aria-hidden="true"></i>里程碑</span>
        <div class="vp">
          <div class="row">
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
        <button
          type="button"
          class="pz"
          :aria-label="tickerPaused ? '继续滚动' : '暂停滚动'"
          :aria-pressed="tickerPaused"
          @click="tickerPaused = !tickerPaused"
        >
          {{ tickerPaused ? '▶' : '❚❚' }}
        </button>
      </section>
    </main>

    <!-- 07 全量 26 份项目档案卡片网格 -->
    <section class="archive" aria-labelledby="pc-arch-h">
      <div class="peek-hd">
        <span class="no">07</span>
        <h2 id="pc-arch-h">全量 26 份项目档案</h2>
        <p>按 4 大赛道完整呈现，上方任意入口与下方卡片均打开同一份详实档案。</p>
      </div>

      <div v-for="track in TRACKS" :key="track.id" class="track-block" :class="`t-${track.id}`">
        <div class="track-sub">
          <i aria-hidden="true"></i>
          {{ track.name }}（{{ getProjectsByTrack(track.id).length }}）
          <span>· {{ track.description }}</span>
        </div>

        <div class="arch">
          <button
            v-for="proj in getProjectsByTrack(track.id)"
            :key="proj.id"
            type="button"
            class="ac"
            :class="`t-${proj.track}`"
            @click="store.openProject(proj.id)"
          >
            <span class="k">
              <span>
                {{ track.shortName }}
                <span v-if="proj.flagshipRank" class="badge-fl"> · 旗舰 #{{ proj.flagshipRank }}</span>
              </span>
              <span>{{ proj.period }}</span>
            </span>
            <span class="h3">{{ proj.name }}</span>
            <span class="p">{{ proj.tagline }}</span>
            <span class="r"><em>角色</em>{{ proj.role }}</span>
            <span class="m">
              <b>{{ proj.heroMetric.value }}</b>{{ proj.heroMetric.label }}
            </span>
          </button>
        </div>
      </div>
    </section>

    <footer class="foot">
      <span>{{ PROFILE.name }} · {{ PROFILE.workEmail }} · github.com/{{ PROFILE.handle }}</span>
      <span>全部 26 个真实项目均标注数据口径与出处，零虚构数据</span>
      <button type="button" @click="store.setPcView('resume')">打开可打印 A4 简历 →</button>
    </footer>
  </div>
</template>
