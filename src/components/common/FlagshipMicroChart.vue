<script setup lang="ts">
import { computed } from 'vue'

defineProps<{
  projectId: string
}>()

const reducedMotion = computed(() =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
)
</script>

<template>
  <!-- #1 伴学 AI：22 vs 35 人力对比柱 -->
  <svg
    v-if="projectId === 'banxue-ai-bot'"
    class="viz"
    viewBox="0 0 92 44"
    aria-hidden="true"
  >
    <line x1="6" y1="38" x2="86" y2="38" stroke="var(--line2, #c4c1b6)" stroke-width="1" />
    <!-- 去年 35 人 -->
    <rect x="14" y="6" width="22" height="32" rx="2" fill="var(--line, #d6d4cb)" />
    <text x="25" y="25" text-anchor="middle" font-size="9" font-weight="700" fill="var(--mute, #6b6a63)">35</text>
    <!-- 今年 22 人 -->
    <rect x="52" y="18" width="22" height="20" rx="2" fill="var(--c)">
      <animate
        v-if="!reducedMotion"
        attributeName="opacity"
        values="1;0.65;1"
        dur="2.6s"
        repeatCount="indefinite"
      />
    </rect>
    <text x="63" y="31" text-anchor="middle" font-size="9" font-weight="700" fill="#ffffff">22</text>
    <!-- 下降趋势虚线与箭头 -->
    <path
      d="M38 11 L50 17"
      fill="none"
      stroke="var(--c)"
      stroke-width="1.6"
      stroke-dasharray="2.5 2"
    />
    <text x="68" y="12" text-anchor="middle" font-size="8.5" font-weight="800" fill="var(--c)">-37%</text>
  </svg>

  <!-- #2 AI 外呼 FT：13 天冲刺格阵 -->
  <svg
    v-else-if="projectId === 'ai-outbound-ft'"
    class="viz"
    viewBox="0 0 92 44"
    aria-hidden="true"
  >
    <g v-for="i in 14" :key="i">
      <rect
        :x="4 + ((i - 1) % 7) * 12.2"
        :y="i <= 7 ? 7 : 23"
        width="9.4"
        height="12"
        rx="2"
        :fill="i <= 13 ? 'var(--c)' : 'var(--line, #d6d4cb)'"
        :opacity="i <= 13 ? 0.35 + (i / 13) * 0.65 : 0.7"
      >
        <animate
          v-if="!reducedMotion && i === 13"
          attributeName="opacity"
          values="1;0.35;1"
          dur="2s"
          repeatCount="indefinite"
        />
      </rect>
    </g>
  </svg>

  <!-- #3 全域企微底座：7×24h 三线脉冲链路 -->
  <svg
    v-else-if="projectId === 'wecom-ai-base'"
    class="viz"
    viewBox="0 0 92 44"
    aria-hidden="true"
  >
    <path
      d="M10 22 H44 M44 22 L80 8 M44 22 H80 M44 22 L80 36"
      fill="none"
      stroke="var(--line2, #c4c1b6)"
      stroke-width="1.5"
    />
    <circle cx="10" cy="22" r="5" fill="var(--c)" opacity="0.7" />
    <circle cx="44" cy="22" r="7" fill="var(--c)" />
    <circle cx="80" cy="8" r="4.2" fill="var(--c)">
      <animate v-if="!reducedMotion" attributeName="opacity" values="1;0.3;1" dur="2.4s" begin="0s" repeatCount="indefinite" />
    </circle>
    <circle cx="80" cy="22" r="4.2" fill="var(--c)">
      <animate v-if="!reducedMotion" attributeName="opacity" values="1;0.3;1" dur="2.4s" begin="0.4s" repeatCount="indefinite" />
    </circle>
    <circle cx="80" cy="36" r="4.2" fill="var(--c)">
      <animate v-if="!reducedMotion" attributeName="opacity" values="1;0.3;1" dur="2.4s" begin="0.8s" repeatCount="indefinite" />
    </circle>
  </svg>

  <!-- #4 自研智能客服：88% 独立接待仪表弧 -->
  <svg
    v-else-if="projectId === 'smart-kefu'"
    class="viz"
    viewBox="0 0 92 44"
    aria-hidden="true"
  >
    <!-- 底层半圆弧 -->
    <path
      d="M16 37 A 30 30 0 0 1 76 37"
      fill="none"
      stroke="var(--line, #d6d4cb)"
      stroke-width="6.5"
      stroke-linecap="round"
    />
    <!-- 88% 进度弧（总弧长约 94.2，88% ≈ 83） -->
    <path
      d="M16 37 A 30 30 0 0 1 76 37"
      fill="none"
      stroke="var(--c)"
      stroke-width="6.5"
      stroke-linecap="round"
      stroke-dasharray="83 120"
    />
    <text x="46" y="34" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--ink, #111)">88%</text>
    <circle cx="74" cy="26" r="2.8" fill="var(--c)">
      <animate v-if="!reducedMotion" attributeName="r" values="2.2;3.6;2.2" dur="2.2s" repeatCount="indefinite" />
    </circle>
  </svg>

  <!-- #5 PRD-Writer & SDD：2% → 58% 跃升阶梯 -->
  <svg
    v-else-if="projectId === 'prd-sdd-skill'"
    class="viz"
    viewBox="0 0 92 44"
    aria-hidden="true"
  >
    <line x1="4" y1="39" x2="88" y2="39" stroke="var(--line2, #c4c1b6)" stroke-width="1" />
    <rect x="6" y="34" width="10" height="5" rx="1.5" fill="var(--c)" opacity="0.35" />
    <rect x="20" y="29" width="10" height="10" rx="1.5" fill="var(--c)" opacity="0.48" />
    <rect x="34" y="23" width="10" height="16" rx="1.5" fill="var(--c)" opacity="0.62" />
    <rect x="48" y="16" width="10" height="23" rx="1.5" fill="var(--c)" opacity="0.76" />
    <rect x="62" y="10" width="10" height="29" rx="1.5" fill="var(--c)" opacity="0.88" />
    <rect x="76" y="4" width="10" height="35" rx="1.5" fill="var(--c)">
      <animate v-if="!reducedMotion" attributeName="opacity" values="1;0.45;1" dur="2.2s" repeatCount="indefinite" />
    </rect>
  </svg>

  <!-- #6 销售引擎 AI 大赛一等奖：14 → 8 → 1 决赛晋级奖杯节点图 -->
  <svg
    v-else
    class="viz"
    viewBox="0 0 92 44"
    aria-hidden="true"
  >
    <path
      d="M12 10 L46 15 M12 18 L46 15 M12 26 L46 29 M12 34 L46 29 M46 15 L78 22 M46 29 L78 22"
      fill="none"
      stroke="var(--line2, #c4c1b6)"
      stroke-width="1.3"
    />
    <!-- 初赛层 -->
    <circle cx="12" cy="10" r="2.8" fill="var(--c)" opacity="0.45" />
    <circle cx="12" cy="18" r="2.8" fill="var(--c)" opacity="0.45" />
    <circle cx="12" cy="26" r="2.8" fill="var(--c)" opacity="0.45" />
    <circle cx="12" cy="34" r="2.8" fill="var(--c)" opacity="0.45" />
    <!-- 决赛 8 强层 -->
    <circle cx="46" cy="15" r="3.8" fill="var(--c)" opacity="0.72" />
    <circle cx="46" cy="29" r="3.8" fill="var(--c)" opacity="0.72" />
    <!-- 冠军节点 -->
    <circle cx="78" cy="22" r="10" fill="none" stroke="var(--c)" stroke-width="1.4" opacity="0.45">
      <animate v-if="!reducedMotion" attributeName="r" values="7;12;7" dur="2.4s" repeatCount="indefinite" />
      <animate v-if="!reducedMotion" attributeName="opacity" values="0.75;0.1;0.75" dur="2.4s" repeatCount="indefinite" />
    </circle>
    <circle cx="78" cy="22" r="6.5" fill="var(--c)" />
    <text x="78" y="25" text-anchor="middle" font-size="8.5" font-weight="800" fill="#ffffff">1</text>
  </svg>
</template>
