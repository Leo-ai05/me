<script setup lang="ts">
import { usePortfolioStore } from '../../composables/usePortfolioStore'
import PcGraphView from './PcGraphView.vue'
import PcListView from './PcListView.vue'
import PcResumeView from './PcResumeView.vue'
import PcDrawer from './PcDrawer.vue'

const store = usePortfolioStore()
</script>

<template>
  <div class="pc-shell">
    <PcGraphView v-if="store.state.pcView === 'graph'" />
    <PcListView v-else-if="store.state.pcView === 'list'" />
    <PcResumeView v-else />
    <PcDrawer />
  </div>
</template>
