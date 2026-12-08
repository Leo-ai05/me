<script setup lang="ts">
import { avatarUrl } from '../../assets/avatar'
import { PROFILE } from '../../data'
import { usePortfolioStore } from '../../composables/usePortfolioStore'

const emit = defineEmits<{
  openProject: [id: string]
  goResume: []
}>()

const store = usePortfolioStore()
</script>

<template>
  <article class="pf-detail">
    <div class="pf-about__hd">
      <div class="pf-about__av">
        <img :src="avatarUrl" alt="朱胜武头像" width="62" height="62" />
      </div>
      <div>
        <h3 class="pf-detail__title">{{ PROFILE.name }}</h3>
        <p class="pf-detail__tg">{{ PROFILE.title }}</p>
        <p style="font-size: 12px; color: #5b6675; margin-top: 2px">
          {{ PROFILE.company }} · {{ PROFILE.department }} · {{ PROFILE.city }} · {{ PROFILE.experienceSummary }}
        </p>
      </div>
    </div>

    <p class="pf-about__manifesto">「{{ PROFILE.manifesto }}」</p>

    <h4><i>01</i>关于我</h4>
    <p v-for="(para, idx) in PROFILE.aboutParagraphs" :key="idx" class="pf-about__p">
      {{ para }}
    </p>

    <h4><i>02</i>近 4 年核心战绩总账（可点击直达档案）</h4>
    <div class="pf-mets">
      <button
        v-for="kpi in PROFILE.topKpis"
        :key="kpi.projectId"
        type="button"
        class="pf-met t-ai-biz"
        style="text-align: left"
        @click="emit('openProject', kpi.projectId)"
      >
        <b>{{ kpi.value }}</b>
        <span>{{ kpi.unit }} · {{ kpi.label }}</span>
        <small>出处：{{ kpi.source }}</small>
      </button>
    </div>

    <h4><i>03</i>四条核心产品原则</h4>
    <ul class="pf-about__pri">
      <li v-for="p in PROFILE.principles" :key="p.title">
        <span class="tag">{{ p.tag }}</span>
        <div>
          <b>{{ p.title }}</b>
          <p>{{ p.detail }}</p>
        </div>
      </li>
    </ul>

    <h4><i>04</i>关键荣誉与里程碑认证</h4>
    <ul class="pf-about__hon">
      <li v-for="h in PROFILE.honors" :key="h.title">
        <small>{{ h.date }}</small>
        <b>{{ h.title }}</b>
        <span>{{ h.detail }}</span>
      </li>
    </ul>

    <div class="pf-about__acts">
      <button type="button" class="primary" @click="emit('goResume')">查看完整可打印简历</button>
      <button type="button" @click="store.copyEmail(PROFILE.workEmail)">复制工作邮箱</button>
      <button type="button" @click="store.copyEmail(PROFILE.personalEmail)">复制个人邮箱</button>
      <a :href="PROFILE.githubUrl" target="_blank" rel="noopener">GitHub @{{ PROFILE.handle }} ↗</a>
    </div>
  </article>
</template>
