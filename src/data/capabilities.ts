import type { CapabilityItem } from '../types/portfolio'

export const CAPABILITIES: CapabilityItem[] = [
  {
    id: 'agent-orchestration',
    name: 'AI Agent 编排与人机协同',
    shortName: 'Agent 编排',
    level: 4,
    levelLabel: '精通',
    description:
      '从单轮对话到有目标、有三层记忆与自主唤醒的客户关系 Agent；设计 9 类自动转人工与「AI 扛广度、人扛深度」协同红线。',
    flagshipIds: ['banxue-ai-bot', 'ai-outbound-ft', 'wecom-ai-base', 'ai-sales-contest'],
    otherIds: [
      'ai-sales-agent-arch',
      'orca-bot-matrix',
      'gg-band-assistant',
      'ai-script-engine',
      'ai-portrait-sidebar'
    ]
  },
  {
    id: 'data-attribution',
    name: '业务数据归因与漏斗实验',
    shortName: '数据归因',
    level: 4,
    levelLabel: '精通',
    description:
      '坚持先定口径与归因再排功能；擅长 A/B 对照实验、双口径指标沉淀（下发 vs 触发）、全漏斗排查与真实 ROI 复算。',
    flagshipIds: ['banxue-ai-bot', 'ai-outbound-ft', 'wecom-ai-base', 'smart-kefu'],
    otherIds: [
      'ai-study-poster',
      'ai-sales-qa-coach',
      'tubatu-scrm',
      'ai-growth-consulting'
    ]
  },
  {
    id: 'rule-platform',
    name: '规则引擎与复杂中台架构',
    shortName: '规则引擎',
    level: 4,
    levelLabel: '精通',
    description:
      '抽象会话属性中枢、条件分组、持续监听触发器、多主体双设备与零污染老系统接入方案，平衡灵活性与确定性护栏。',
    flagshipIds: ['banxue-ai-bot', 'wecom-ai-base', 'smart-kefu'],
    otherIds: [
      'aisaas-platform',
      'banxue-crm-system',
      'private-payment-flow',
      'ai-sales-agent-arch',
      'camp-telesale-growth'
    ]
  },
  {
    id: 'sdd-engineering',
    name: 'SDD / AI 产品工程化工作流',
    shortName: 'SDD 工程化',
    level: 4,
    levelLabel: '精通',
    description:
      'PRD-Writer Skill 三件套、SDD 产品交付产物标准、交互评审包、只读排障 MCP 与迭代复盘自动化 Skill 体系。',
    flagshipIds: ['ai-outbound-ft', 'prd-sdd-skill', 'ai-sales-contest'],
    otherIds: [
      'review-package-flow',
      'ft-super-squad',
      'agile-automation-skills',
      'private-session-mcp'
    ]
  },
  {
    id: 'rag-prompt',
    name: 'RAG 知识库与 Prompt 工程',
    shortName: 'RAG & Prompt',
    level: 4,
    levelLabel: '精通',
    description:
      '构建四模应答（向量/ES/LLM/Coze）、ES 历史会话实时聚合、70+ 维学情变量注入、销冠话术蒸馏与真用户模拟评测。',
    flagshipIds: ['wecom-ai-base', 'smart-kefu', 'ai-sales-contest'],
    otherIds: [
      'ai-script-engine',
      'aisaas-platform',
      'ai-sales-qa-coach',
      'gg-band-assistant'
    ]
  },
  {
    id: 'ft-management',
    name: 'FT 跨职能统筹与项目管理',
    shortName: 'FT 与敏捷统筹',
    level: 4,
    levelLabel: '精通',
    description:
      '担任 3 人 FT 组长与 8 人研发 Scrum Master，擅长砍枝节需求、老系统低风险拍板、48h 准入清单与分批释放人力。',
    flagshipIds: ['banxue-ai-bot', 'ai-outbound-ft', 'prd-sdd-skill'],
    otherIds: [
      'ft-super-squad',
      'agile-automation-skills',
      'camp-telesale-growth'
    ]
  },
  {
    id: 'scrm-growth',
    name: '多渠道私域增长与 SCRM',
    shortName: '私域与 SCRM',
    level: 4,
    levelLabel: '精通',
    description:
      '覆盖企微云托管、渠道活码均分、A/B/C/D 意向分层、学情海报裂变、客服引流资源位与装修线索加微转化全链路。',
    flagshipIds: ['banxue-ai-bot', 'wecom-ai-base', 'smart-kefu'],
    otherIds: [
      'banxue-crm-system',
      'private-payment-flow',
      'tubatu-scrm',
      'ai-portrait-sidebar',
      'camp-telesale-growth'
    ]
  },
  {
    id: 'prototype-code',
    name: '高保真原型与前端源码协同',
    shortName: '源码级原型',
    level: 3,
    levelLabel: '熟练',
    description:
      '首创驱动 AI 读取真实 GitLab 前端 Vue 源码生成高保真交互原型，双轨发布预览，关键时刻可驱动 AI 补位写代码上线。',
    flagshipIds: ['ai-outbound-ft', 'prd-sdd-skill'],
    otherIds: [
      'review-package-flow',
      'prototype-lab-oss',
      'indextts-duet-app',
      'camp-telesale-growth'
    ]
  },
  {
    id: 'voice-multimodal',
    name: '语音外呼 / ASR / TTS 多模态',
    shortName: '语音与多模态',
    level: 3,
    levelLabel: '熟练',
    description:
      '对接火山引擎外呼与号码池、Qwen-TTS-VC 音色克隆、IndexTTS-2 双人情感播客、语音实战陪练与多模态海报生成。',
    flagshipIds: ['ai-outbound-ft', 'ai-sales-contest'],
    otherIds: [
      'ai-sales-qa-coach',
      'indextts-duet-app',
      'ai-study-poster'
    ]
  },
  {
    id: 'model-governance',
    name: '多模型网关与平台治理',
    shortName: '模型治理',
    level: 3,
    levelLabel: '熟练',
    description:
      '设计逻辑模型解耦、影响分析、灰度升级与自动回滚、双模型容灾、Redis 并发限流与 L0–L3 分级降级链。',
    flagshipIds: ['smart-kefu', 'ai-sales-contest'],
    otherIds: [
      'aisaas-platform',
      'ai-sales-agent-arch',
      'private-session-mcp'
    ]
  }
]
