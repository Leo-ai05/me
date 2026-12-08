import type { ProfileInfo } from '../types/portfolio'

export const PROFILE: ProfileInfo = {
  name: '朱胜武',
  handle: 'Leo-ai05',
  githubUrl: 'https://github.com/Leo-ai05',
  title: '高级 AI 产品经理 · AI 业务闭环与产品工程化',
  shortTitle: '高级 AI 产品经理 · 洋葱学园',
  company: '洋葱学园（光合新知）',
  department: '武汉电销技术 · 产品组',
  city: '武汉',
  education: '本科 · 电子商务',
  experienceSummary: '7 年产品 / 3 年+ AI 实战',
  workEmail: 'zhushengwu@guanghe.tv',
  personalEmail: '13135601031@163.com',
  updatedAt: '2026-12-08',
  manifesto: '把 AI 从辅助工具，做成真正能扛业绩、省人力、有归因的业务承接主体。',
  summary:
    '2019 年入行，7 年+ 产品经理经验，3 年+ AI 产品从 0 到 1 至规模化落地实战。2022.11 加入洋葱学园武汉电销技术产品组，主导伴学 AI 机器人、AI 外呼接入 CRM（FT 组长）、全域企微 AI 机器人底座、自研智能客服与 AIsaas 中台等核心产品线；同时沉淀团队首个 PRD 标准化 Skill 与 SDD 产品交付规范，推动电销团队 SDD 渗透率从 2% 跃升至 58%。',
  aboutParagraphs: [
    '我是朱胜武，目前在洋葱学园（光合新知）武汉电销技术产品组担任高级 AI 产品经理，也在 AI 外呼等关键项目里担任 3 人 FT 小组组长与迭代 Scrum Master。',
    '这 3 年多，我把精力集中在两件事上：一是深入电销、伴学、客服、私域与心理健康一线，用 AI 重构业务承接模型——让暑促伴学用 22 人接住去年 35 人的服务盘子，让 3 人 FT 小组 13 个工作日打通 7 套系统完成 AI 外呼全量上线，让智能客服独立接待率从 65% 提至 88% 并实现 514 万+ 引流创收。',
    '二是把 AI 用在产品经理自己的交付链路上：沉淀团队首个 PRD 标准化 Skill 三件套、推动《SDD-产品交付产物标准》落地、让 AI 读取真实 GitLab Vue 源码产出高保真交互原型，半年交付 81 份 PRD、62 个原型、58 个需求包，推动团队 SDD 渗透率从 2%–3% 提升至 58%。',
    '这一页收集了我近 7 年（重点聚焦近 4 年）的 26 个真实项目档案。所有量化数字均源自述职报告、半年总结、FT 结项评审、BI 周报与申报材料，并逐项标注口径与来源，POC 测算与已实现结果严格区分。'
  ],
  topKpis: [
    {
      value: '22 vs 35 人',
      unit: '人力 -37%',
      label: '伴学 AI 暑促承接去年盘子 · 推算年省 117 万',
      source: '2026H1 总结 & 伴学暑促周报',
      projectId: 'banxue-ai-bot'
    },
    {
      value: '13 工作日',
      unit: '7 套系统',
      label: '3 人 FT 组长交付 AI 外呼全量上线 · 接通与加微翻倍',
      source: 'AI外呼 FT 结项评审报告 12-02',
      projectId: 'ai-outbound-ft'
    },
    {
      value: '2% → 58%',
      unit: 'SDD 渗透率',
      label: '团队首个 PRD Skill · 半年产出 81 PRD / 62 原型',
      source: '2026H1 总结 & 涨薪支撑材料',
      projectId: 'prd-sdd-skill'
    },
    {
      value: '一等奖',
      unit: '14 队突围',
      label: '销售引擎 AI 实战大赛决赛第 1 · QC 均分 91',
      source: '2026-06-11 销售引擎 AI 实战大赛',
      projectId: 'ai-sales-contest'
    }
  ],
  principles: [
    {
      tag: '业务模型',
      title: '换模型，不只交功能',
      detail: '比起堆需求，更看重把人力线性扩张的旧流程换成「AI 扛广度、人扛深度」的新服务模型。'
    },
    {
      tag: '数据归因',
      title: '先定口径与归因，再排功能',
      detail: '任何指标型目标必须先对齐数据归因与漏斗口径，再拆能力里程碑，拒绝用不可核验指标自嗨。'
    },
    {
      tag: '工程杠杆',
      title: '把 AI 用在搬运，把思考留给人',
      detail: 'PRD 给人看评审，SDD 给 AI 看开发，让 AI 读真实前端源码出高保真原型，把精力留在业务判断。'
    },
    {
      tag: '系统护栏',
      title: '护栏用确定性规则兜底',
      detail: '业务边界、防风控、转人工与降级策略必须由可观测的系统护栏保障，不赌模型临场发挥。'
    }
  ],
  honors: [
    {
      date: '2026-06-11',
      title: '销售引擎 AI 实战大赛一等奖',
      detail: '14 队初赛 → 8 队决赛，「钱力以赴队」路演者 + 架构师，队内贡献 70%'
    },
    {
      date: '2026-07-02',
      title: '团队首个 PRD 标准化 Skill & SDD 交付标准推动者',
      detail: '流程沉淀为团队正式交付标准，推动电销团队 SDD 渗透率由 2–3% 提升至 58%（需求口径 64.9%）'
    },
    {
      date: '2026-12-02',
      title: 'AI 外呼接入 CRM · 3 人 FT 小组组长',
      detail: '13 个工作日打通 7 套系统，交付 32 故事点，实际人效超现行基准 45%–48%'
    },
    {
      date: '2026-11',
      title: '洋葱公司级 AI 作品三连发申报作者',
      detail: '全域 AI 企微机器人底座 / 情境化话术引擎 / 学情规划海报自动化三项同时申报'
    }
  ],
  experiences: [
    {
      company: '洋葱学园（光合新知）',
      department: '武汉电销技术 · 产品组',
      period: '2022-11 ~ 至今',
      role: '高级 AI 产品经理 / FT 小组组长 / Scrum Master',
      highlights: [
        '从 0 到 1 主导自研智能客服、企业级 AI 中台 AIsaas、伴学 AI 机器人、电销私域企微 AI 机器人（1.0→2.0）、AI 销售质检与陪练、AI 外呼接入 CRM（FT 组长）等核心产品线',
        '伴学 AI 机器人暑促用 22 人接住去年 35 人服务盘子（人力 -37%，推算年省 117 万），累计服务近 2.3 万人次，中位等待时长从 3分22秒压至 25秒（快 8 倍）',
        '担任 3 人 FT 小组组长，0 专职测试/设计下 13 工作日打通 7 套系统完成 AI 外呼全量上线，接通率 35.75%→50.15%、真人有效率与加微率均翻倍',
        '近一年在飞书项目推进 227 个需求 / 288.5 故事点（AI 类占比 71%），2026H1 实现 0 提测延期、96.5% 交付准时率、0 产品遗漏；兼任 Scrum Master 协调 8 位研发并行交付',
        '主导沉淀团队首个 PRD 标准化 Skill 与 SDD 产品交付体系，半年 AI 产出 81 份 PRD、62 个可交互原型、58 个需求包、209 份飞书文档，SDD 渗透率从 2–3% 提升至 58%'
      ]
    },
    {
      company: '土巴兔科技有限公司',
      department: '用户运营与增长产品线',
      period: '2021-06 ~ 2022-09',
      role: '核心产品经理',
      highlights: [
        '负责 SCRM 社交化用户运营系统（工作台、用户公海、策略运营、好友列表、设备管理、加粉配置、社群应用），日均承接 2,800 条装修线索',
        '通过漏斗分析重构加微与二维码分配链路：7 天装修用户加微率由 54% → 60% → 63%（+9pp），落地加微可售率由 36% → 40%'
      ]
    },
    {
      company: '山东茶吉送科技有限公司',
      department: '产品部',
      period: '2019-07 ~ 2021-05',
      role: '产品经理',
      highlights: [
        '负责产品 0-1 需求采集、竞品分析、原型设计与项目管理',
        '建立瀑布与敏捷相结合的研发交付全流程，推动跨职能团队按期高质量交付'
      ]
    }
  ],
  liveNow: [
    {
      projectId: 'ai-outbound-ft',
      name: 'AI 外呼接入 CRM（扩量与二期）',
      status: '一期全量上线，扩量与号码池优化推进中',
      since: '2026-10 起',
      track: 'ai-biz'
    },
    {
      projectId: 'wecom-ai-base',
      name: '全域 AI 企微机器人 & 下一代 AI 销售员',
      status: '90+ 云设备日承接 1,000–2,000 新线索，演进 Agent 架构',
      since: '2025-12 起',
      track: 'ai-biz'
    },
    {
      projectId: 'orca-bot-matrix',
      name: 'Orca 个人 5-Bot 多智能体协作矩阵',
      status: '大内总管 / GG Band / 唐飞虎 / 财神爷 / 吴亦凡日常运行',
      since: '2026-10 起',
      track: 'personal'
    }
  ],
  evolution: [
    {
      id: 'stage-1',
      step: '01',
      period: '2023-06',
      title: '单点 AI 问答',
      summary: '自研智能客服替代第三方智齿，聚焦 RAG 准确率与降转人工率。',
      projectIds: ['smart-kefu', 'onion-treehole'],
      milestone: '转人工率 45% → 12%，独立接待率达 88%'
    },
    {
      id: 'stage-2',
      step: '02',
      period: '2023-11',
      title: '企业级 AI 中台',
      summary: '沉淀多模型统一接入、知识库与模型治理中台 AIsaas，横向赋能 6 条业务线。',
      projectIds: ['aisaas-platform', 'ai-sales-qa-coach'],
      milestone: '赋能 6 条业务线，AI 销售质检与陪练跑通 A/B 实证'
    },
    {
      id: 'stage-3',
      step: '03',
      period: '2025-12',
      title: '企微规则与 Agent 底座',
      summary: '打通扣子与企微云设备，抽象会话属性中枢与多线复用底座，直接承接一线业绩。',
      projectIds: ['wecom-ai-base', 'banxue-ai-bot', 'ai-script-engine', 'ai-study-poster'],
      milestone: '电销/伴学/体验营三线复用，伴学人力 -37%，话术开口率 +16~20pp'
    },
    {
      id: 'stage-4',
      step: '04',
      period: '2026-02',
      title: 'SDD 产品工程化',
      summary: '打造 PRD 标准化 Skill、高保真源码原型与交互评审包，让 AI 进入团队标准交付链。',
      projectIds: ['prd-sdd-skill', 'review-package-flow', 'prototype-lab-oss'],
      milestone: '电销 SDD 渗透率 2% → 58%，2026H1 0 延期 0 遗漏'
    },
    {
      id: 'stage-5',
      step: '05',
      period: '2026-10',
      title: 'FT 超级小组交付',
      summary: '产品经理当 FT 组长 + 必要时 AI 补位写代码，3 人小队 13 天打通 7 套核心系统。',
      projectIds: ['ai-outbound-ft', 'ft-super-squad', 'agile-automation-skills'],
      milestone: '人效超基准 45%–48%，提炼 4 条团队可复用 FT 打法'
    },
    {
      id: 'stage-6',
      step: '06',
      period: '2026-11',
      title: 'Multi-Agent 自主协同',
      summary: '推进下一代有记忆、自主唤醒的 AI 销售员架构，并在个人工作流落地 Orca 5-Bot 与只读 MCP。',
      projectIds: ['ai-sales-agent-arch', 'orca-bot-matrix', 'gg-band-assistant', 'private-session-mcp'],
      milestone: '业务 Agent 架构定型 + 个人 5-Bot 每日协同运行'
    }
  ],
  ticker: [
    { date: '2026-12', text: 'AI 外呼 3 人 FT 结项：13 工作日打通 7 系统，接通率 50.15% / 加微率翻倍', projectId: 'ai-outbound-ft' },
    { date: '2026-11', text: '公司 AI 作品三连发申报：全域企微底座 / 情境话术引擎 / 学情海报自动化', projectId: 'wecom-ai-base' },
    { date: '2026-11', text: 'GG Band 个人飞书四路查证智能答疑网关上线日常运行', projectId: 'gg-band-assistant' },
    { date: '2026-10', text: 'Orca 5-Bot 多智能体个人协作矩阵搭建并接入飞书常驻桥接', projectId: 'orca-bot-matrix' },
    { date: '2026-09', text: '下一代 AI 销售员架构定型 + 私域会话只读 MCP 5 工具落地排障', projectId: 'ai-sales-agent-arch' },
    { date: '2026-08', text: '伴学 AI 暑促战绩：22 人接住去年 35 人盘子（-37%），回复提速 8 倍', projectId: 'banxue-ai-bot' },
    { date: '2026-07', text: 'PRD 标准化 Skill 沉淀为团队《SDD-产品交付产物标准》，渗透率跃升至 58%', projectId: 'prd-sdd-skill' },
    { date: '2026-06', text: '销售引擎 AI 实战大赛一等奖（14 队突围，钱力以赴队路演者 + 架构师）', projectId: 'ai-sales-contest' },
    { date: '2026-05', text: '私域 2.0 付费流程 A/B/C/D 意向分层与 SDD 交互式评审包体系落地', projectId: 'private-payment-flow' },
    { date: '2026-03', text: '伴学 AI 0-1 启动；高保真原型库 Leo-ai05/prototypes 启航（已沉淀 62+ 套）', projectId: 'prototype-lab-oss' },
    { date: '2025-12', text: '全域 AI 企微机器人底座 1.0 启动，打通扣子与云手机托管', projectId: 'wecom-ai-base' },
    { date: '2025-08', text: '伴学人服比跃升 1:900（头部 1:1200）；洋葱树洞 5 月触达 277 万用户', projectId: 'banxue-crm-system' },
    { date: '2024-10', text: 'AI 销售质检与陪练上线：A/B 实验新人有效通话翻 3 倍+', projectId: 'ai-sales-qa-coach' },
    { date: '2023-11', text: '企业级 AI 中台 AIsaas 0-1 搭建，横向赋能 6 条内部业务线', projectId: 'aisaas-platform' },
    { date: '2023-06', text: '自研智能客服替代第三方智齿：转人工 45%→12%，累计引流创收 514 万+', projectId: 'smart-kefu' },
    { date: '2022-11', text: '加入洋葱学园（光合新知）武汉电销技术产品组' },
    { date: '2021-06', text: '土巴兔 SCRM 核心 PM：日均 2,800 线索，7 天加微率 54% → 63%', projectId: 'tubatu-scrm' },
    { date: '2019-07', text: '山东茶吉送入行产品经理，开启 0-1 产品与敏捷项目管理实践' }
  ],
  hotKeywords: ['伴学', 'AI外呼', 'SDD', '企微机器人', '一等奖', 'Agent', '智能客服', 'MCP']
}
