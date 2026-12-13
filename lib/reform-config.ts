export interface SurveyDimension {
    id: 'A' | 'B' | 'C' | 'D' | 'E'
    code: string
    name: string
    shortName: string
    description: string
    color: string
    questions: {
        id: string
        text: string
    }[]
}

export interface WeeklySession {
    week: number
    dateLabel: string
    title: string
    module: string
    status: 'upcoming' | 'live' | 'completed' | 'planned'
    summary: string
    linkedUnit: number
    linkedTaskId?: string
    liveUrl?: string
    replayUrl?: string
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

export interface ReformMilestone {
    date: string
    stage: string
    title: string
    detail: string
    status: 'done' | 'active' | 'upcoming'
}

export const REFORM_META = {
    workshopName: '天青出海工坊',
    projectTitle: '基于真实汝瓷外贸网站的高职英语“课岗对接”教改实践',
    projectLevel: '2026 校级重点教学改革研究项目',
    school: '汝州职业技术学院',
    leader: '刘可可（讲师 / 硕士 / 刘可可名师工作室负责人）',
    teamStructure: '英语骨干教师 + 非遗汝瓷导师 + 心理成长导师（跨界双师团队）',
    recruitedCount: 140,
    cycle: '2026.11 — 2027.11',
    scheduleRule: '每周一次线上实操课 + 课后平台工单打卡（平时考核加分对接）',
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
        shortName: '汝瓷英语认知',
        description: '评估对汝瓷历史、非遗技艺及对应英文表达的初始掌握程度',
        color: '#4c879d',
        questions: [
            {
                id: 'q1',
                text: '我了解汝瓷的历史地位与核心工艺特点（如天青釉色、蝉翼开片、玛瑙入釉等）。',
            },
            {
                id: 'q2',
                text: '目前我能用英语大致介绍至少 1~2 件汝瓷器物或工艺特征。',
            },
            {
                id: 'q3',
                text: '我认为将英语学习与汝瓷非遗产业相结合，比传统纯课本学习更有价值。',
            },
        ],
    },
    {
        id: 'B',
        code: 'DIM-B',
        name: '跨境外贸与独立站实务了解',
        shortName: '外贸实务认知',
        description: '评估对跨境电商独立站运营、海外受众需求与外贸文案规范的认知基线',
        color: '#0071e3',
        questions: [
            {
                id: 'q4',
                text: '我了解跨境外贸独立站（如 originru.com）的基本结构与海外买家的关注点。',
            },
            {
                id: 'q5',
                text: '我了解英文产品标题、卖点描述（Listing）或海外社媒推介的基本写法。',
            },
            {
                id: 'q6',
                text: '我能初步判断一段面向海外消费者的英文产品文案是否地道、有吸引力。',
            },
        ],
    },
    {
        id: 'C',
        code: 'DIM-C',
        name: '英语学习心理与开口自信度',
        shortName: '心理与自信度',
        description: '配合心理导师跟踪外语畏难情绪缓解与跨文化表达自信变化',
        color: '#0d9488',
        questions: [
            {
                id: 'q7',
                text: '面对较长的英文写作或双语展示任务时，我能够保持平稳心态、不轻易退缩。',
            },
            {
                id: 'q8',
                text: '我愿意在学习平台或实践小组中主动用英语尝试表达和交流。',
            },
            {
                id: 'q9',
                text: '我对通过本阶段实践明显提升自己的英语应用能力抱有信心。',
            },
        ],
    },
    {
        id: 'D',
        code: 'DIM-D',
        name: 'AI 工具辅助英语学习能力',
        shortName: 'AI 协同能力',
        description: '评估使用大模型与 Prompt 提示词进行英文写作、翻译和润色的实操基础',
        color: '#6366f1',
        questions: [
            {
                id: 'q10',
                text: '我平时会主动使用 AI 工具（如大模型助手）来辅助英语阅读、翻译或写作。',
            },
            {
                id: 'q11',
                text: '我懂得通过设定角色、目标受众、风格等 Prompt 指令，引导 AI 生成更精准的英文内容。',
            },
            {
                id: 'q12',
                text: '对 AI 生成的英文文案，我具备基本的核验与二次修改意识，而不会直接照搬。',
            },
        ],
    },
    {
        id: 'E',
        code: 'DIM-E',
        name: '职业规划与未来就业思考',
        shortName: '就业规划思考',
        description: '跟踪学生对实习、竞赛、作品集及未来职业竞争力的长期认知演变',
        color: '#c9a962',
        questions: [
            {
                id: 'q13',
                text: '我对自己毕业后的实习方向、岗位选择或未来就业已经有比较清晰的思考。',
            },
            {
                id: 'q14',
                text: '我认为“专业背景 + 外语表达 + AI 工具”复合技能会显著增强我的求职竞争力。',
            },
            {
                id: 'q15',
                text: '我计划在未来一年积极参加外语技能大赛、职业规划大赛或积累可展示的实战作品集。',
            },
        ],
    },
]

export const ALL_QUESTION_IDS = SURVEY_DIMENSIONS.flatMap(d => d.questions.map(q => q.id))

export const WEEKLY_SESSIONS: WeeklySession[] = [
    {
        week: 1,
        dateLabel: '第 1 周 · 开营启动',
        title: '开营导学：认识真实汝瓷出海站与 AI 英语新玩法',
        module: '破冰导学',
        status: 'upcoming',
        summary: '拆解天青出海工坊学习路径与平时分考核规则，完成全员学情前测摸底，初探 originru.com 与 ruwares.cv 双平台联动。',
        linkedUnit: 1,
        linkedTaskId: 'task-01',
    },
    {
        week: 2,
        dateLabel: '第 2 周 · 文化溯源',
        title: '天青釉色与蝉翼开片：如何把宋瓷美学讲给海外买家听',
        module: '模块一 · 品牌溯源',
        status: 'planned',
        summary: '结合《AI时代汝瓷英语》Unit 1-2 与非遗汝瓷导师解读，提取核心英文术语并建立个人汝瓷外贸高频词库。',
        linkedUnit: 2,
        linkedTaskId: 'task-01',
    },
    {
        week: 3,
        dateLabel: '第 3 周 · Prompt 入门',
        title: 'Prompt 意图协商法：让 AI 写出高转化英文产品标题与卖点',
        module: '模块二 · AI 文案创编',
        status: 'planned',
        summary: '从“中式直译草稿”出发，掌握 Role / Audience / Tone / Glaze Parameters 四要素提示词结构，完成首份独立站英文文案。',
        linkedUnit: 7,
        linkedTaskId: 'task-02',
    },
    {
        week: 4,
        dateLabel: '第 4 周 · 实战复盘',
        title: '网站运营者一线分享：海外买家到底看重什么？',
        module: '模块二 · 运营实战',
        status: 'planned',
        summary: '邀请 originru.com 运营者分享独立站真实运营案例与受众偏好，结合学生第 3 周文案做现场诊断与迭代优化。',
        linkedUnit: 7,
        linkedTaskId: 'task-02',
    },
    {
        week: 5,
        dateLabel: '第 5 周 · 社媒与沟通',
        title: '60 秒海外短视频英文脚本 & 常见买家 FAQ 应答实战',
        module: '模块三 · 跨文化沟通',
        status: 'planned',
        summary: '围绕开片是否为瑕疵、防震包装物流、器物养护等真实海外客诉与咨询场景，编写高情商跨文化英文回复。',
        linkedUnit: 9,
        linkedTaskId: 'task-03',
    },
    {
        week: 6,
        dateLabel: '第 6 周 · 路演与作品集',
        title: '双语成果路演、个人出海作品集整理与赛事孵化对接',
        module: '模块四 · 路演展示',
        status: 'planned',
        summary: '跨界导师联合点评优秀作品，整理个人“AI + 跨境英文”求职作品集，推荐优秀成员备战外研社·国才杯与职规赛。',
        linkedUnit: 8,
        linkedTaskId: 'task-04',
    },
]

export const REFORM_TASKS: ReformTask[] = [
    {
        id: 'task-01',
        code: '工单 01',
        weekLabel: '第 1–2 周',
        title: '汝瓷品牌溯源与核心英文术语卡',
        subtitle: '浏览 originru.com 产品页，提炼 5 组汝瓷非遗工艺中英对照表达并写出简短介绍',
        points: 20,
        linkedUnit: 2,
        originRuRef: '观察 originru.com 的器物名称、釉色描述与文化背景段落',
        requirements: [
            '任选 1 件汝瓷器物（如天青釉莲花碗、水仙盆、茶盏等），列出 5 个核心英文关键词',
            '先写出自己的中文/英文原始介绍草稿',
            '借助 AI 助教润色成自然地道的一段英文文化简介（60–100 词）',
        ],
        promptTemplate:
            '[Role]: Cross-cultural Chinese Ceramics Copywriter\n[Target Audience]: Global tea lovers interested in Song Dynasty aesthetics\n[Parameters]: Tone="Warm & Poetic", Keywords="sky-blue glaze, cicada-wing crackles"\n[Task]: Rewrite my draft into an engaging 80-word introduction.',
        sampleDraft: '这个碗是汝窑天青色的，手工拉坯，质量特别好，开片非常漂亮，很有宋代风格。',
        sampleOutput:
            'Rain-washed Sky Blue, born from thousand-degree kiln fire. Handcrafted Ru Kiln teaware featuring delicate cicada-wing crackles — an authentic piece of Northern Song dynasty aesthetics for global tea connoisseurs.',
    },
    {
        id: 'task-02',
        code: '工单 02',
        weekLabel: '第 3–4 周',
        title: '海外独立站英文产品页（Listing）创编',
        subtitle: '使用 Prompt 提示词框架，协同 AI 产出 1 份完整英文标题 + 3 条核心卖点',
        points: 25,
        linkedUnit: 7,
        originRuRef: '参考 originru.com 真实商品详情页结构与英文卖点表达习惯',
        requirements: [
            '写出原始中文产品卖点草稿（不用担心英文基础）',
            '附上你设计的 Prompt 提示词指令（体现角色、受众、语气要求）',
            '提交经自己审核修改后的英文标题（Hero Headline）+ 3 条核心卖点（Bullet Points）',
        ],
        promptTemplate:
            '[Role]: Cross-border E-commerce Copywriter for Ru Kiln Teaware\n[Audience]: Overseas tea collectors & boutique gift buyers\n[Task]: Create 1 compelling product headline and 3 concise bullet points highlighting craftsmanship, glaze aesthetics, and safe global shipping.',
        sampleDraft: '天青色功夫茶杯，玛瑙入釉，手感温润，带礼盒防震包装，适合送礼和自己喝茶。',
        sampleOutput:
            'Sky-Blue Celadon Gongfu Teacup — Crafted with Natural Agate Glaze\n• Velvet-like Jade Glaze: Subtle translucent luster inspired by rain-cleared Song skies.\n• Artisanal Kiln Heritage: Hand-thrown and individually fired for one-of-a-kind crackle lines.\n• Gift-Ready Safe Shipping: Custom shock-proof gift box engineered for worldwide delivery.',
    },
    {
        id: 'task-03',
        code: '工单 03',
        weekLabel: '第 5 周',
        title: '海外社媒推介脚本 / 买家 FAQ 应答',
        subtitle: '任选其一：写一段 60 秒 TikTok/Instagram 英文口播脚本，或回复海外买家关于“开片裂纹”的咨询',
        points: 25,
        linkedUnit: 9,
        originRuRef: '针对海外客户最常问的“开片是不是破损”“如何养瓷”开展跨文化沟通',
        requirements: [
            '明确选择场景（A：海外社媒 60 秒短视频脚本 / B：海外买家开片工艺客诉答复）',
            '提交原始思路草稿、AI 协同 Prompt 与最终英文成品',
            '在反思栏说明你对 AI 输出做了哪些人工修正（如语气更礼貌、术语更准确）',
        ],
        promptTemplate:
            '[Role]: Friendly Cross-border Customer Experience Specialist\n[Scenario]: An overseas buyer worries that the fine crackle lines on their Ru Kiln teacup are shipping damage.\n[Task]: Write a warm, reassuring English reply explaining "cicada-wing crackles" (蝉翼开片) as a prized traditional artistry feature.',
        sampleDraft: '亲爱的顾客，这不是碎了，这是汝瓷特有的开片工艺，越养越漂亮，放心使用。',
        sampleOutput:
            'Thank you so much for reaching out! Please rest assured that your teacup is completely intact. Those delicate web-like lines are known as "cicada-wing crackles" (Kaipian) — a signature hallmark of authentic Ru Kiln porcelain prized for over 900 years. As you brew tea, the glaze gently absorbs tea essence, making your cup uniquely yours over time.',
    },
    {
        id: 'task-04',
        code: '工单 04',
        weekLabel: '第 6 周',
        title: '双语路演展示与个人出海作品集汇总',
        subtitle: '整理本阶段最满意的 1 份代表作，撰写双语推介词，为竞赛孵化与实践评价做准备',
        points: 30,
        linkedUnit: 8,
        originRuRef: '结合全学期实践沉淀可写入个人简历与参赛申报书的出海英文代表作',
        requirements: [
            '汇总你最满意的汝瓷英文产品文案/社媒脚本作为代表作',
            '撰写 1 段 1 分钟双语路演开场与亮点介绍',
            '总结你在英语学习、AI 使用及未来职业规划上的真实收获',
        ],
        promptTemplate:
            '[Role]: Bilingual Presentation Coach\n[Task]: Polish my 1-minute English pitch introducing how I used AI + Ru Kiln cultural storytelling to craft authentic overseas copy.',
        sampleDraft: '大家好，我这学期在天青出海工坊学会了用AI写汝瓷英文文案，让我不再害怕开口说英语。',
        sampleOutput:
            'Hello everyone! Through the Sky-Blue Global Workshop, I transformed from memorizing isolated words to collaborating with AI on real Ru Kiln overseas storytelling — bridging Song Dynasty craftsmanship with global audiences.',
    },
]

export const REFORM_MILESTONES: ReformMilestone[] = [
    {
        date: '2026.11',
        stage: '阶段 01',
        title: '项目立项筹备与真实网站合作对接',
        detail: '依托刘可可名师工作室与跨界双师团队，完成《AI时代汝瓷英语》智能教学平台（ruwares.cv）建设，并与真实汝瓷外贸网站 originru.com 达成教学素材与经验分享合作。',
        status: 'done',
    },
    {
        date: '2026.12',
        stage: '阶段 02',
        title: '「天青出海工坊」跨班招募 140 名学生',
        detail: '面向全校各班联合英语教研组开展招新，实际招募 140 名学生入群参与线上教改实验，在 ruwares.cv 正式开设教改专区。',
        status: 'active',
    },
    {
        date: '2026.12',
        stage: '阶段 03',
        title: '全员学情与认知前测基线采集',
        detail: '通过教改专区在线收集 140 名学生关于汝瓷英语、外贸认知、英语心理自信、AI 能力与未来就业思考的原始前测数据，建立学号级实证档案。',
        status: 'active',
    },
    {
        date: '2027.01 — 2027.06',
        stage: '阶段 04',
        title: '每周线上实操授课与 4 大工单实战闭环',
        detail: '按周开展线上直播/回放教学，学生在平台提交“草稿 → Prompt → 终稿”全过程工单，形成平时分过程性激励与优秀案例墙展示。',
        status: 'upcoming',
    },
    {
        date: '2027.07 — 2027.11',
        stage: '阶段 05',
        title: '赛事孵化、就业追踪、后测对比与结项评估',
        detail: '结合明年外语/职规竞赛成绩、实习就业去向、行业/网站反馈与同量表后测配对分析，产出高质量《教改结项研究报告》与教改论文。',
        status: 'upcoming',
    },
]

export const SAMPLE_SHOWCASE_ITEMS = [
    {
        id: 'demo-1',
        isDemo: true,
        studentName: '示范案例 · 25跨境电商班',
        taskCode: '工单 01',
        taskTitle: '汝瓷天青釉海外独立站首屏文案',
        rawDraft: '这个碗是汝窑天青色的，手工拉坯，质量特别好，开片非常漂亮，外国人买很值。',
        finalOutput:
            'Rain-washed Sky Blue, born from thousand-degree kiln fire. Handcrafted Ru Kiln teaware featuring delicate cicada-wing crackles — an authentic piece of Northern Song dynasty aesthetics for global tea connoisseurs.',
        teacherFeedback: '准确抓住了“雨过天青”与“蝉翼开片”的文化意象，摆脱了中式直译，符合海外茶器藏家审美。',
        score: 96,
    },
    {
        id: 'demo-2',
        isDemo: true,
        studentName: '示范案例 · 25商务英语班',
        taskCode: '工单 03',
        taskTitle: '海外买家“开片工艺”咨询高情商回复',
        rawDraft: '亲爱的顾客，这不是碎了，这是汝瓷特有的开片工艺，越养越漂亮，放心使用。',
        finalOutput:
            'Please rest assured that your teacup is completely intact. Those delicate web-like lines are "cicada-wing crackles" (Kaipian) — a prized hallmark of authentic Ru Kiln porcelain for over 900 years, growing richer in patina with every brew.',
        teacherFeedback: '先安抚再科普非遗文化价值，把潜在客诉转化为品牌好感，极具外贸实操水准。',
        score: 94,
    },
]
