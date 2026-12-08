<script setup lang="ts">
import { computed } from 'vue'
import type { ProjectItem } from '../../types/portfolio'
import { TRACK_MAP, PROJECT_MAP } from '../../data'

const props = defineProps<{
  project: ProjectItem
}>()

const emit = defineEmits<{
  open: [id: string]
}>()

const trackMeta = computed(() => TRACK_MAP[props.project.track])

const relatedProjects = computed(() =>
  props.project.relatedIds
    .map((id) => PROJECT_MAP[id])
    .filter((item): item is ProjectItem => Boolean(item))
)

const sections = [
  { id: 'sec-metrics', num: '01', label: '量化指标' },
  { id: 'sec-bg', num: '02', label: '背景与角色' },
  { id: 'sec-arch', num: '03', label: '方案架构' },
  { id: 'sec-dec', num: '04', label: '关键判断' },
  { id: 'sec-out', num: '05', label: '实证结果' },
  { id: 'sec-tl', num: '06', label: '时间线' }
]

function scrollToSection(sectionId: string) {
  const el = document.getElementById(`${props.project.id}-${sectionId}`)
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}
</script>

<template>
  <article class="pf-detail" :class="`t-${project.track}`">
    <div class="pf-detail__meta">
      <span class="pf-badge">
        {{ trackMeta.name }}
        <template v-if="project.flagshipRank"> · 旗舰 #{{ project.flagshipRank }}</template>
      </span>
      <span class="pf-badge pf-badge--period">{{ project.period }}</span>
      <span v-if="project.isLive" class="pf-badge pf-badge--live">● 正在运行</span>
    </div>

    <h3 class="pf-detail__title">{{ project.name }}</h3>
    <p class="pf-detail__tg">{{ project.tagline }}</p>

    <nav class="pf-toc" aria-label="档案目录">
      <button
        v-for="s in sections"
        :key="s.id"
        type="button"
        @click="scrollToSection(s.id)"
      >
        <i>{{ s.num }}</i>{{ s.label }}
      </button>
    </nav>

    <!-- 01 核心量化指标 -->
    <h4 :id="`${project.id}-sec-metrics`"><i>01</i>核心量化指标（均标注口径/来源）</h4>
    <div class="pf-mets">
      <div v-for="(m, idx) in project.metrics" :key="idx" class="pf-met">
        <b>{{ m.value }}</b>
        <span>{{ m.label }}</span>
        <span v-if="m.note" class="note">{{ m.note }}</span>
        <small>出处：{{ m.source }}</small>
      </div>
    </div>

    <!-- 02 背景与我的角色 -->
    <h4 :id="`${project.id}-sec-bg`"><i>02</i>项目背景与我的角色</h4>
    <p class="pf-role">我的角色：{{ project.role }}</p>
    <ul class="pf-list" style="margin-top: 10px">
      <li v-for="(bg, idx) in project.background" :key="idx">{{ bg }}</li>
    </ul>

    <!-- 03 方案与架构思路 -->
    <h4 :id="`${project.id}-sec-arch`"><i>03</i>方案与架构思路</h4>
    <ul class="pf-list">
      <li v-for="(item, idx) in project.architecture" :key="idx">{{ item }}</li>
    </ul>

    <!-- 04 关键产品判断与取舍 -->
    <h4 :id="`${project.id}-sec-dec`"><i>04</i>关键产品判断与取舍</h4>
    <ul class="pf-decs">
      <li v-for="(dec, idx) in project.decisions" :key="idx">
        <b><span>D{{ idx + 1 }}</span>{{ dec.title }}</b>
        <dl>
          <dt>背景</dt>
          <dd>{{ dec.context }}</dd>
          <dt>判断</dt>
          <dd>{{ dec.choice }}</dd>
          <dt>结果</dt>
          <dd>{{ dec.impact }}</dd>
        </dl>
      </li>
    </ul>

    <!-- 05 实证结果 -->
    <h4 :id="`${project.id}-sec-out`"><i>05</i>实证结果与复盘沉淀</h4>
    <ul class="pf-list">
      <li v-for="(out, idx) in project.outcomes" :key="idx">{{ out }}</li>
    </ul>

    <!-- 方法与技术栈 -->
    <h4><i>06</i>方法论与技术栈标签</h4>
    <div class="pf-chips">
      <span v-for="tag in project.tags" :key="tag" class="pf-chip">{{ tag }}</span>
    </div>

    <!-- 里程碑时间线 -->
    <h4 :id="`${project.id}-sec-tl`"><i>07</i>关键里程碑</h4>
    <ul class="pf-tl">
      <li v-for="(tl, idx) in project.timeline" :key="idx">
        <time>{{ tl.date }}</time>
        <span>{{ tl.event }}</span>
      </li>
    </ul>

    <!-- 关联项目 -->
    <template v-if="relatedProjects.length > 0">
      <h4><i>08</i>关联项目档案</h4>
      <div class="pf-rel">
        <button
          v-for="rel in relatedProjects"
          :key="rel.id"
          type="button"
          :class="`t-${rel.track}`"
          @click="emit('open', rel.id)"
        >
          <b>{{ rel.shortName }}</b>
          <span>{{ rel.tagline }}</span>
        </button>
      </div>
    </template>
  </article>
</template>
