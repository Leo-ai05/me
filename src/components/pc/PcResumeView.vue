<script setup lang="ts">
import { avatarUrl } from '../../assets/avatar'
import {
  PROFILE,
  FLAGSHIP_PROJECTS,
  TRACKS,
  CAPABILITIES,
  getProjectsByTrack
} from '../../data'
import { usePortfolioStore } from '../../composables/usePortfolioStore'

defineProps<{
  printOnly?: boolean
}>()

const store = usePortfolioStore()

const nonFlagshipByTrack = TRACKS.map((track) => ({
  track,
  items: getProjectsByTrack(track.id).filter((p) => !p.flagshipRank)
}))

function printPage() {
  window.print()
}
</script>

<template>
  <div class="pc-resume">
    <nav v-if="!printOnly" class="pc-resume__bar no-print" aria-label="简历操作">
      <div class="left">
        <button type="button" class="back-btn" @click="store.backFromResume()">← 返回作品集</button>
        <div class="pf-switch" role="group" aria-label="切换视图">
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
      </div>

      <div class="right">
        <button type="button" class="sec-btn" @click="store.copyEmail(PROFILE.workEmail)">
          复制邮箱
        </button>
        <button type="button" class="print-btn" @click="printPage">下载 PDF / 打印</button>
      </div>
    </nav>

    <main class="sheet">
      <header class="head">
        <div class="head-id">
          <div class="head-av">
            <img :src="avatarUrl" alt="朱胜武头像" width="60" height="60" />
          </div>
          <div>
            <h1>{{ PROFILE.name }}</h1>
            <p class="role">{{ PROFILE.title }}</p>
          </div>
        </div>
        <ul class="contact">
          <li>{{ PROFILE.company }} · {{ PROFILE.department }}</li>
          <li>{{ PROFILE.city }} · {{ PROFILE.education }} · {{ PROFILE.experienceSummary }}</li>
          <li>
            工作邮箱：<a :href="`mailto:${PROFILE.workEmail}`">{{ PROFILE.workEmail }}</a>
          </li>
          <li>
            个人邮箱：<a :href="`mailto:${PROFILE.personalEmail}`">{{ PROFILE.personalEmail }}</a>
          </li>
          <li>
            <a :href="PROFILE.githubUrl" target="_blank" rel="noopener">github.com/{{ PROFILE.handle }}</a>
          </li>
        </ul>
      </header>

      <!-- 个人概述与核心战绩 -->
      <section>
        <h2>个人概述与核心战绩</h2>
        <p class="manifesto">「{{ PROFILE.manifesto }}」</p>
        <p class="intro">{{ PROFILE.summary }}</p>
        <dl class="facts">
          <div v-for="kpi in PROFILE.topKpis" :key="kpi.projectId">
            <dt>
              {{ kpi.value }}
              <small>{{ kpi.unit }}</small>
            </dt>
            <dd>{{ kpi.label }}</dd>
          </div>
        </dl>
      </section>

      <!-- 产品观与荣誉 -->
      <section class="ethos">
        <h2>产品原则与荣誉</h2>
        <ul class="pri">
          <li v-for="p in PROFILE.principles" :key="p.title">
            <b><small>{{ p.tag }}</small>{{ p.title }}</b>
            <span>{{ p.detail }}</span>
          </li>
        </ul>
        <ul class="hon">
          <li v-for="h in PROFILE.honors" :key="h.title">
            <b>{{ h.date }}</b>{{ h.title }}（{{ h.detail }}）
          </li>
        </ul>
      </section>

      <!-- 工作经历 -->
      <section>
        <h2>工作经历</h2>
        <article v-for="exp in PROFILE.experiences" :key="exp.company" class="job">
          <div class="row">
            <h3>
              {{ exp.company }}
              <template v-if="exp.department"> · {{ exp.department }}</template>
            </h3>
            <span class="when">{{ exp.period }}</span>
          </div>
          <p class="sub">{{ exp.role }}</p>
          <ul>
            <li v-for="(item, idx) in exp.highlights" :key="idx">{{ item }}</li>
          </ul>
        </article>
      </section>

      <!-- 6 大旗舰项目 -->
      <section>
        <h2>旗舰代表项目（6 项 · 点击可查阅完整档案与决策细节）</h2>
        <article v-for="proj in FLAGSHIP_PROJECTS" :key="proj.id" class="proj">
          <div class="row">
            <h3>
              <button type="button" class="proj-link" @click="store.openProject(proj.id)">
                #{{ proj.flagshipRank }} {{ proj.name }}
              </button>
            </h3>
            <span class="when">{{ proj.period }}</span>
          </div>
          <p class="sub">{{ proj.role }}</p>
          <p style="margin-top: 3px">{{ proj.tagline }}</p>
          <ul>
            <li v-for="(out, idx) in proj.outcomes.slice(0, 2)" :key="idx">{{ out }}</li>
          </ul>
          <p class="mets">
            <span v-for="(m, idx) in proj.metrics" :key="idx">
              <b>{{ m.value }}</b> {{ m.label }}
            </span>
          </p>
          <p class="stack">{{ proj.tags.join(' · ') }}</p>
        </article>
      </section>

      <!-- 其它 19 个项目分组索引 -->
      <section>
        <h2>其它 19 个实践项目索引</h2>
        <div v-for="grp in nonFlagshipByTrack" :key="grp.track.id" class="others">
          <h3>{{ grp.track.name }}（{{ grp.items.length }} 项）</h3>
          <ul>
            <li v-for="item in grp.items" :key="item.id">
              <button type="button" @click="store.openProject(item.id)">{{ item.name }}</button>
              <span>（{{ item.period }}）：{{ item.tagline }}</span>
            </li>
          </ul>
        </div>
      </section>

      <!-- 10 项核心能力矩阵 -->
      <section>
        <h2>核心能力矩阵</h2>
        <dl class="skills">
          <div v-for="cap in CAPABILITIES" :key="cap.id">
            <dt>
              {{ cap.name }} <small>{{ cap.levelLabel }}</small>
            </dt>
            <dd>{{ cap.description }}</dd>
          </div>
        </dl>
      </section>

      <footer class="foot">
        全部 25 项真实项目档案及量化指标均标注口径与来源，支持逐项核验 · 更新于 {{ PROFILE.updatedAt }}
      </footer>
    </main>
  </div>
</template>
