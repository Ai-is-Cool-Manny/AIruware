export interface SurveyDimension {
    id: 'A' | 'B' | 'C' | 'D' | 'E'
    code: string
    name: string
    shortName: string
    description: string
    color: string
    gradient: string
    questions: {
        id: string
        text: string
    }[]
}

export interface HorizontalTimelineStage {
    id: string
    step: string
    badge: string
    title: string
    subtitle: string
    summary: string
    highlightTag: string
    highlightText: string
    accentFrom: string
    accentTo: string
    showcaseCategory: ShowcaseCategory
}

export type ShowcaseCategory = 'video' | 'research' | 'ai-work' | 'competition'

export interface ShowcaseItem {
    id: string
    category: ShowcaseCategory
    isTemplate?: boolean
    tag: string
    title: string
    teamName: string
    members: string
    dateLabel: string
    summary: string
    reflection: string
    // Video template fields (Bilibili)
    bilibiliUrl?: string
    bilibiliBvid?: string
    socialPlatform?: string
    durationLabel?: string
    // Field research template fields
    location?: string
    researchFindings?: string[]
    photoCaptions?: string[]
    // AI work & speech template fields
    promptSnippet?: string
    englishHighlight?: string
    // Competition template fields
    competitionName?: string
    mentorNote?: string
}

export interface ReformTask {
    id: string
    code: string
    weekLabel: string
    title: string
    subtitle: string
    points: number
    linkedUnit: number
    originRuRef: string
    requirements: string[]
    promptTemplate: string
    sampleDraft: string
    sampleOutput: string
}

export const REFORM_META = {
    workshopName: '天青出海工坊',
    projectTitle: '基于真实汝瓷外贸网站的高职英语“课岗对接”教改实践',
    projectLevel: '高职英语特色教学改革展示平台',
    school: '汝州职业技术学院',
    leader: '刘可可（讲师 / 硕士 / 刘可可名师工作室负责人）',
    teamStructure: '英语骨干教师 + 非遗汝瓷导师 + 心理成长导师',
    cycle: '2026.11 — 2027.11',
    partnerSite: 'https://originru.com',
    partnerSiteLabel: 'originru.com',
}

export const SURVEY_SCALE_LABELS = [
    { value: 1, label: '非常不符合', short: '1' },
    { value: 2, label: '不太符合', short: '2' },
    { value: 3, label: '一般 / 中立', short: '3' },
    { value: 4, label: '比较符合', short: '4' },
    { value: 5, label: '非常符合', short: '5' },
]

export const SURVEY_DIMENSIONS: SurveyDimension[] = [
    {
        id: 'A',
        code: 'DIM-A',
        name: '汝瓷文化与英文表达认知',
        shortName: '汝瓷英文认知',
        description: '了解您目前对汝瓷非遗技艺、文化底蕴及英文宣讲表达的初始基础',
        color: '#0071e3',
        gradient: 'from-[#0071e3] to-[#38bdf8]',
        questions: [
            {
                id: 'q1',
                text: '我了解汝瓷的历史文化价值与核心非遗技艺（如天青釉色、蝉翼开片、玛瑙入釉等）。',
            },
            {
                id: 'q2',
                text: '目前我能用英语大致介绍至少 1~2 件汝瓷器物，或做简短的英文文化宣讲。',
            },
            {
                id: 'q3',
                text: '我认为结合汝瓷非遗产业开展英语实践，比单纯背诵课本更有价值和获得感。',
            },
        ],
    },
    {
        id: 'B',
        code: 'DIM-B',
        name: '海外社媒、英文短视频与外贸认知',
        shortName: '社媒与外贸实战',
        description: '评估对小组社媒账号运营、英文短视频制作及真实外贸网站的了解程度',
        color: '#5856d6',
        gradient: 'from-[#5856d6] to-[#818cf8]',
        questions: [
            {
                id: 'q4',
                text: '我了解跨境外贸网站（如 originru.com）或海外社交平台推广中国文化产品的基本方式。',
            },
            {
                id: 'q5',
                text: '我对小组合作策划、拍摄/剪辑英文主题短视频并运营社交账号有基本认识。',
            },
            {
                id: 'q6',
                text: '我了解如何针对海外受众撰写简洁、有吸引力的英文标题、简介或互动文案。',
            },
        ],
    },
    {
        id: 'C',
        code: 'DIM-C',
        name: 'AI 工具辅助学习与创意创作',
        shortName: 'AI 赋能创作',
        description: '评估运用 AI 工具完成英文文案、宣讲稿打磨及创意内容制作的能力基线',
        color: '#0891b2',
        gradient: 'from-[#0891b2] to-[#2dd4bf]',
        questions: [
            {
                id: 'q7',
                text: '我平时会主动借助 AI 工具辅助英文翻译、口语练习、文案写作或视频脚本构思。',
            },
            {
                id: 'q8',
                text: '我懂得通过清晰指令（Prompt）让 AI 生成更贴合汝瓷文化或英文宣讲场景的内容。',
            },
            {
                id: 'q9',
                text: '使用 AI 生成英文作品时，我会主动检查、修改并融入自己的理解，而不是直接照搬。',
            },
        ],
    },
    {
        id: 'D',
        code: 'DIM-D',
        name: '英语学习自信与团队实践意愿',
        shortName: '学习自信与协作',
        description: '跟踪外语开口心态、小组共创热情以及深入企业实地调研的参与意愿',
        color: '#059669',
        gradient: 'from-[#059669] to-[#34d399]',
        questions: [
            {
                id: 'q10',
                text: '面对英文出镜表达、汝瓷英文宣讲或小组展示时，我能够保持积极心态、不轻易畏难。',
            },
            {
                id: 'q11',
                text: '我期待跟随老师走进汝瓷企业开展实地调研，并与小组成员共同撰写调研报告。',
            },
            {
                id: 'q12',
                text: '我相信通过“线上学习 + 小组实践 + 作品展出”的方式，我的英语应用能力会明显提升。',
            },
        ],
    },
    {
        id: 'E',
        code: 'DIM-E',
        name: '职业规划、赛事与未来就业思考',
        shortName: '职规与就业思考',
        description: '记录对大学生职业规划大赛、外语赛事以及未来实习就业方向的初始思考',
        color: '#f97316',
        gradient: 'from-[#f97316] to-[#fbbf24]',
        questions: [
            {
                id: 'q13',
                text: '我对毕业后的实习方向、岗位选择或未来就业已经有比较清晰的思考。',
            },
            {
                id: 'q14',
                text: '我有兴趣结合本次实践积累的作品，参与大学生职业规划大赛或外语类技能竞赛。',
            },
            {
                id: 'q15',
                text: '我认为“专业技能 + 英语表达 + AI 创作 + 社媒实践”能显著增强我未来的就业竞争力。',
            },
        ],
    },
]

export const ALL_QUESTION_IDS = SURVEY_DIMENSIONS.flatMap(d => d.questions.map(q => q.id))

export const HORIZONTAL_TIMELINE_STAGES: HorizontalTimelineStage[] = [
    {
        id: 'stage-1',
        step: 'STAGE 01',
        badge: '启航 · 摸底建档',
        title: '线上开营与学情基线采集',
        subtitle: '明确路径 · 建立成长起点',
        summary:
            '以每周线上赋能授课为起点，完成全体成员入营学情前测，打通真实汝瓷外贸站 originru.com 与智能平台 ruwares.cv 的联动学习。',
        highlightTag: '原始实证数据',
        highlightText: '记录英语认知、AI 基础与就业思考起点，为后期成效对比留存真实坐标。',
        accentFrom: '#0071e3',
        accentTo: '#38bdf8',
        showcaseCategory: 'ai-work',
    },
    {
        id: 'stage-2',
        step: 'STAGE 02',
        badge: '实战 · 社媒出海',
        title: '小组开设社媒账号与英文短视频',
        subtitle: '真实运营 · 用镜头讲好汝瓷',
        summary:
            '学生组成项目小组，开设并运营社媒账号，自主策划、拍摄并剪辑汝瓷主题英文短视频，将优秀视频作品嵌入专区展播。',
        highlightTag: '代表实践产出',
        highlightText: '60 秒汝瓷天青釉色英文微视频 + 小组账号运营日志 + 成员创作感悟。',
        accentFrom: '#5856d6',
        accentTo: '#818cf8',
        showcaseCategory: 'video',
    },
    {
        id: 'stage-3',
        step: 'STAGE 03',
        badge: '行走 · 产教融合',
        title: '走进汝瓷企业实地调研与报告',
        subtitle: '脚步丈量产业 · 真实对话匠人',
        summary:
            '导师带队深入汝州本土汝瓷工坊与外贸一线实地采风，近距离观摩烧制工艺、访谈手艺人与运营者，归来梳理形成图文并茂的产业调研报告。',
        highlightTag: '现场图文留痕',
        highlightText: '实地调研照片画廊 + 工艺英译发现 + 跨文化出海痛点分析报告。',
        accentFrom: '#0891b2',
        accentTo: '#2dd4bf',
        showcaseCategory: 'research',
    },
    {
        id: 'stage-4',
        step: 'STAGE 04',
        badge: '赋能 · AI 共创',
        title: 'AI 创作作品与英语汝瓷宣讲',
        subtitle: '人机协同 · 跨越语言门槛',
        summary:
            '系统学习 AI 提示词与多模态创作工具，用 AI 辅助完成外贸英文文案、双语海报以及“用英语讲好汝瓷非遗”主题宣讲作品，上传网站公开展出。',
        highlightTag: '跃升对比样例',
        highlightText: '从朴素中文草稿蜕变为 “Rain-washed Sky Blue · delicate cicada-wing crackles”。',
        accentFrom: '#0ea5e9',
        accentTo: '#6366f1',
        showcaseCategory: 'ai-work',
    },
    {
        id: 'stage-5',
        step: 'STAGE 05',
        badge: '绽放 · 赛事远航',
        title: '职规赛孵化与成长全景评估',
        subtitle: '以赛促学 · 链接未来就业',
        summary:
            '将工坊沉淀的视频、调研报告与 AI 双语作品转化为大学生职业规划大赛与外语技能大赛的硬核素材，结合赛事表现、就业与行业反馈形成完整成果闭环。',
        highlightTag: '远期育人成果',
        highlightText: '个人可展示出海作品集 + 赛事风采记录 + 结项实证成果全景呈现。',
        accentFrom: '#f97316',
        accentTo: '#f43f5e',
        showcaseCategory: 'competition',
    },
]

export const SHOWCASE_CATEGORIES: {
    id: 'all' | ShowcaseCategory
    label: string
    pillColor: string
}[] = [
    { id: 'all', label: '全部精彩', pillColor: 'from-[#0071e3] to-[#5856d6]' },
    { id: 'video', label: '英文短视频 · 社媒运营', pillColor: 'from-[#0071e3] to-[#06b6d4]' },
    { id: 'research', label: '企业实地调研', pillColor: 'from-[#0891b2] to-[#0d9488]' },
    { id: 'ai-work', label: 'AI 作品与汝瓷宣讲', pillColor: 'from-[#4f46e5] to-[#0071e3]' },
    { id: 'competition', label: '职规赛与赛事风采', pillColor: 'from-[#f97316] to-[#eab308]' },
]

// 预留的 4 套内容展示模版（后续可直接替换为学生真实提交审核上墙的作品）
export const SHOWCASE_TEMPLATES: ShowcaseItem[] = [
    {
        id: 'tpl-video-1',
        category: 'video',
        isTemplate: true,
        tag: '英文短视频 · 社媒运营模版',
        title: '《一分钟看懂“雨过天青”：汝窑天青釉英文推介》',
        teamName: '第 01 组 · 瓷韵映像小队（预留展示位）',
        members: '张同学 / 李同学 / 王同学 · 跨班共创',
        dateLabel: '视频展播模版 01',
        socialPlatform: '小组社媒运营账号 · 英文短视频',
        durationLabel: '01:28 · 中英双语字幕',
        bilibiliUrl: 'https://www.bilibili.com',
        summary:
            '小组围绕 originru.com 中的经典莲花式温碗，自主编写 60 秒英文口播脚本并配以双语字幕剪辑成片，在小组社媒账号持续发布运营，并通过外链嵌入专区展播。',
        reflection:
            '“以前总觉得自己口语不好不敢出镜，这次和组员一起用 AI 打磨逐句发音、剪出一条流畅的英文短视频发到小组社媒账号，看到点赞和评论那一刻特别有成就感！”',
    },
    {
        id: 'tpl-research-1',
        category: 'research',
        isTemplate: true,
        tag: '企业实地调研 · 图文报告模版',
        title: '《走进汝瓷工坊：非遗烧制技艺与海外传播调研》',
        teamName: '第 02 组 · 窑火探访小队（预留展示位）',
        members: '赵同学 / 陈同学 / 周同学 · 实地调研小组',
        dateLabel: '实地调研模版 02',
        location: '汝州本土汝瓷工坊 & 技艺展馆',
        summary:
            '跟随导师深入生产一线，记录拉坯、施釉、满釉支烧与开片形成细节，并结合海外买家常见疑问，形成图文双语调研纪要。',
        researchFindings: [
            '一线观察：海外藏家最关注“蝉翼开片”成因与玛瑙入釉的温润光泽感。',
            '表达升级：整理出 12 组工坊实景图与对应地道英文工艺解说词。',
            '传播建议：用短视频拍“开窑瞬间 + 英文解说”，比纯文字更能打动海外受众。',
        ],
        photoCaptions: ['拉坯成型实拍位', '天青釉色近景位', '小组访谈合影位'],
        reflection:
            '“走出教室亲手摸到刚出窑的汝瓷温润釉面，再回头写英文介绍，那些单词不再是死记硬背的字母，而是活生生的中国手艺。”',
    },
    {
        id: 'tpl-ai-1',
        category: 'ai-work',
        isTemplate: true,
        tag: 'AI 创作与英文宣讲 · 作品模版',
        title: '《用 AI 讲好汝瓷故事：双语宣讲与英文文案创作》',
        teamName: '第 03 组 · AI 瓷语宣讲团（预留展示位）',
        members: '刘同学 / 吴同学 · AI 协同创作',
        dateLabel: 'AI 作品模版 03',
        promptSnippet:
            '[Role]: Ru Kiln Cultural Ambassador · [Tone]: Warm & Poetic · [Focus]: Rain-washed Sky Blue & Cicada-wing Crackles',
        englishHighlight:
            '“Rain-washed Sky Blue, born from thousand-degree kiln fire. Handcrafted Ru Kiln teaware featuring delicate cicada-wing crackles — carrying 900 years of Northern Song serenity to tea tables around the world.”',
        summary:
            '借助 AI 助教进行多轮意图协商与跨文化语气调优，将朴素中文描述打磨为适合英语宣讲展示与外贸网站呈现的双语代表作。',
        reflection:
            '“学会了给 AI 下精准指令后，我们不仅做出了像样的英文宣讲稿，还学会了怎么辨别哪些英文词才真正配得上宋代美学。”',
    },
    {
        id: 'tpl-comp-1',
        category: 'competition',
        isTemplate: true,
        tag: '职规赛与赛事风采 · 成长模版',
        title: '《高职英语遇见千年汝瓷：职规赛备赛风采录》',
        teamName: '职规赛孵化梯队（预留展示位）',
        members: '工坊参赛成员 · 英语 + 心理 + 非遗导师联合打磨',
        dateLabel: '赛事孵化模版 04',
        competitionName: '大学生职业规划大赛 / “外研社·国才杯”外语技能大赛',
        summary:
            '把工坊中真实的社媒运营数据、企业调研收获与 AI 英文宣讲视频整合进个人职业规划路径，讲述“非遗文化跨境数字传播者”的清晰成长蓝图。',
        mentorNote:
            '真实践带来真底气：有真实网站素材、有实地调研脚步、有亲手做出的英文作品，站上赛场自然从容自信。',
        reflection:
            '“以前写职业规划总觉得空洞，现在我把小组拍的汝瓷英文视频和调研报告放进成长作品集，第一次真正看清了自己未来可以走的路。”',
    },
]

// 保留工单基础结构，供后台数据接口与后期学生账号上传模块平滑衔接
export const REFORM_TASKS: ReformTask[] = [
    {
        id: 'task-01',
        code: '主题 01',
        weekLabel: '社媒短视频',
        title: '小组英文短视频与社媒推介',
        subtitle: '提交英文短视频嵌入链接、英文脚本与小组社媒运营感悟',
        points: 25,
        linkedUnit: 2,
        originRuRef: '结合 originru.com 器物特点策划英文短视频推介',
        requirements: [
            '以小组为单位运营社媒账号，确定 1 件汝瓷主题并制作英文短视频',
            '提交视频播放链接、英文简介与小组实践感悟',
        ],
        promptTemplate: '[Role]: Short Video Scriptwriter for Ru Kiln Teaware',
        sampleDraft: '介绍一只天青色汝窑茶杯的开片与釉色之美。',
        sampleOutput: 'Discover the poetic beauty of Northern Song sky-blue Ru Kiln porcelain.',
    },
    {
        id: 'task-02',
        code: '主题 02',
        weekLabel: '企业调研',
        title: '汝瓷企业实地调研报告',
        subtitle: '上传调研现场照片、产业观察摘要与心得感悟',
        points: 25,
        linkedUnit: 7,
        originRuRef: '结合实地工坊采风与跨境外贸实务形成调研记录',
        requirements: [
            '记录实地走访照片与访谈要点',
            '提炼 3 条关于汝瓷非遗文化海外传播的真实观察',
        ],
        promptTemplate: '[Role]: Bilingual Field Research Editor',
        sampleDraft: '走访本地汝瓷工坊，记录施釉与开片工艺特点。',
        sampleOutput: 'Field Insights: Bridging Traditional Ru Kiln Craftsmanship with Global Tea Lovers.',
    },
    {
        id: 'task-03',
        code: '主题 03',
        weekLabel: 'AI 创作宣讲',
        title: 'AI 协同英文作品与汝瓷宣讲',
        subtitle: '使用 AI 工具打磨英文文案、宣讲稿或创意海报',
        points: 25,
        linkedUnit: 9,
        originRuRef: '依托 AI 助教完成跨文化英文宣讲内容创作',
        requirements: [
            '保存原始草稿、AI 提示词与润色后的英文终稿',
            '分享人工修改亮点与跨文化表达心得',
        ],
        promptTemplate: '[Role]: Cross-cultural Ru Kiln Ambassador',
        sampleDraft: '用英语向外国朋友介绍汝瓷的历史与釉色。',
        sampleOutput: 'Rain-washed Sky Blue: A 900-year dialogue between kiln fire and Song aesthetics.',
    },
    {
        id: 'task-04',
        code: '主题 04',
        weekLabel: '职规与赛事',
        title: '职业规划与外语赛事作品沉淀',
        subtitle: '汇总工坊代表作，打磨参赛展示材料与成长反思',
        points: 25,
        linkedUnit: 8,
        originRuRef: '整合全周期实践素材赋能职规赛与外语技能竞赛',
        requirements: [
            '整理个人代表作品与参赛陈述亮点',
            '记录参赛打磨历程与未来职业规划思考',
        ],
        promptTemplate: '[Role]: Career & Bilingual Pitch Coach',
        sampleDraft: '结合汝瓷出海实践讲述我的职业规划目标。',
        sampleOutput: 'Empowering intangible heritage through AI and cross-cultural English communication.',
    },
]
