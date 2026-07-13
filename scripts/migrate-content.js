const fs = require('fs');
const path = require('path');

const sourceFile = path.join(__dirname, '../AI时代汝瓷英语.md');
const outputChaptersDir = path.join(__dirname, '../content/chapters');
const outputDataDir = path.join(__dirname, '../public/data');

// Ensure output directories exist
if (!fs.existsSync(outputChaptersDir)) {
    fs.mkdirSync(outputChaptersDir, { recursive: true });
}
if (!fs.existsSync(outputDataDir)) {
    fs.mkdirSync(outputDataDir, { recursive: true });
}

// 1. Metadata mapping for units
const METADATA = {
    1: {
        titleCN: "汝瓷简介",
        level: "初级",
        duration: "4周",
        color: "from-blue-500 to-cyan-500",
        icon: "🏺",
        description: "探索汝瓷的起源与基础知识，了解这一中国传统瓷器的历史背景"
    },
    2: {
        titleCN: "汝瓷釉色艺术",
        level: "初级",
        duration: "5周",
        color: "from-cyan-500 to-teal-500",
        icon: "🎨",
        description: "深入了解汝瓷釉色的艺术特点，学习天青色的独特魅力"
    },
    3: {
        titleCN: "汝瓷工艺",
        level: "中级",
        duration: "5周",
        color: "from-green-500 to-emerald-500",
        icon: "⚒️",
        description: "学习汝瓷的精湛工艺，掌握传统制瓷技术的英文表达"
    },
    4: {
        titleCN: "汝瓷造型与装饰",
        level: "中级",
        duration: "5周",
        color: "from-purple-500 to-pink-500",
        icon: "✨",
        description: "探索汝瓷的造型与装饰艺术，了解器型设计的美学原则"
    },
    5: {
        titleCN: "汝瓷设计与创新",
        level: "中级",
        duration: "5周",
        color: "from-orange-500 to-red-500",
        icon: "💡",
        description: "汝瓷设计与创新发展，探讨传统与现代的融合"
    },
    6: {
        titleCN: "汝瓷制造与智能生产",
        level: "高级",
        duration: "5周",
        color: "from-indigo-500 to-blue-500",
        icon: "🏭",
        description: "现代汝瓷制造与智能生产技术，学习工业4.0相关词汇"
    },
    7: {
        titleCN: "汝瓷市场营销与国际贸易",
        level: "高级",
        duration: "5周",
        color: "from-pink-500 to-rose-500",
        icon: "🌍",
        description: "汝瓷的市场营销与国际贸易，掌握商务英语表达"
    },
    8: {
        titleCN: "汝瓷鉴赏与收藏",
        level: "高级",
        duration: "5周",
        color: "from-teal-500 to-green-500",
        icon: "🔍",
        description: "汝瓷鉴赏与收藏知识，学习艺术品评价的专业术语"
    },
    9: {
        titleCN: "汝瓷文化与跨文化交流",
        level: "高级",
        duration: "5周",
        color: "from-violet-500 to-purple-500",
        icon: "🤝",
        description: "汝瓷文化与跨文化交流，提升文化传播能力"
    },
    10: {
        titleCN: "汝瓷修复与保护",
        level: "高级",
        duration: "5周",
        color: "from-amber-500 to-orange-500",
        icon: "🛡️",
        description: "汝瓷修复与保护技术，了解文物保护的专业知识"
    }
};

// 2. Commonly used phonetics for ceramic terms
const PHONETICS = {
    "ware": "/weə(r)/",
    "kiln": "/kɪln/",
    "glaze": "/ɡleɪz/",
    "crackle": "/ˈkrækl/",
    "imperial": "/ɪmˈpɪəriəl/",
    "dynasty": "/ˈdɪnəsti/",
    "authentic": "/ɔːˈθentɪk/",
    "rare": "/reə(r)/",
    "elegant": "/ˈelɪɡənt/",
    "treasure": "/ˈtreʒə(r)/",
    "celadon": "/ˈselədɒn/",
    "agate": "/ˈæɡət/",
    "texture": "/ˈtekstʃə(r)/",
    "aesthetic": "/iːsˈθetɪk/",
    "craftsmanship": "/ˈkrɑːftsmənʃɪp/",
    "courtyard": "/ˈkɔːt jɑːd/",
    "porcelain": "/ˈpɔːsəlɪn/",
    "ceramic": "/səˈræmɪk/",
    "pottery": "/ˈpɒtəri/",
    "emperor": "/ˈempərə(r)/",
    "shards": "/ʃɑːdz/",
    "excavate": "/ˈekskəveɪt/",
    "tribute": "/ˈtrɪbjuːt/",
    "monochrome": "/ˈmɒnəkrəʊm/",
    "craze": "/kreɪz/",
    "matrix": "/ˈmeɪtrɪks/",
    "iron": "/ˈaɪən/",
    "oxidation": "/ˌɒksɪˈdeɪʃn/",
    "reduction": "/rɪˈdʌkʃn/",
    "firing": "/ˈfaɪərɪŋ/",
    "clay": "/kleɪ/",
    "slip": "/slɪp/",
    "saggar": "/ˈsæɡə(r)/",
    "temperatures": "/ˈtemprətʃəz/",
    "body": "/ˈbɒdi/",
    "form": "/fɔːm/",
    "decoration": "/ˌdekəˈreɪʃn/",
    "motif": "/məʊˈtiːf/",
    "incised": "/ɪnˈsaɪzd/",
    "carved": "/kɑːvd/",
    "undecorated": "/ʌnˈdekəreɪtɪd/",
    "innovation": "/ˌɪnəˈveɪʃn/",
    "redesign": "/ˌriːdɪˈzaɪn/",
    "smart": "/smɑːt/",
    "automation": "/ˌɔːtəˈmeɪʃn/",
    "precision": "/prɪˈsɪʒn/",
    "marketing": "/ˈmɑːkɪtɪŋ/",
    "export": "/ɪkˈspɔːt/",
    "branding": "/ˈbrændɪŋ/",
    "collection": "/kəˈlekʃn/",
    "appreciation": "/əˌpriːʃiˈeɪʃn/",
    "connoisseur": "/ˌkɒnəˈsɜː(r)/",
    "restoration": "/ˌrestəˈreɪʃn/",
    "conservation": "/ˌkɒnsəˈveɪʃn/",
    "heritage": "/ˈherɪtɪdʒ/",
    "preservation": "/ˌprezəˈveɪʃn/",
    "accomplish": "/əˈkʌmplɪʃ/",
    "benefit": "/ˈbenɪfɪt/",
    "challenge": "/ˈtʃælɪndʒ/",
    "determine": "/dɪˈtɜːmɪn/",
    "efficient": "/ɪˈfɪʃnt/",
    "fundamental": "/ˌfʌndəˈmentl/",
    "gradually": "/ˈɡrædʒuəli/",
    "hypothesis": "/haɪˈpɒθəsɪs/",
    "implement": "/ˈɪmplɪment/"
};

function guessPartOfSpeech(word, definitionCN) {
    const manual = {
        "ware": "n.", "kiln": "n.", "glaze": "n.", "crackle": "n.", "celadon": "n.",
        "agate": "n.", "texture": "n.", "craftsmanship": "n.", "courtyard": "n.",
        "accomplish": "v.", "benefit": "n.", "challenge": "n.", "determine": "v.",
        "efficient": "adj.", "fundamental": "adj.", "gradually": "adv.", "hypothesis": "n.",
        "implement": "v.", "excavate": "v.", "oxidation": "n.", "reduction": "n.",
        "firing": "n.", "saggar": "n.", "motif": "n.", "incised": "adj.", "carved": "adj.",
        "undecorated": "adj.", "innovation": "n.", "smart": "adj.", "automation": "n.",
        "precision": "n.", "marketing": "n.", "export": "v.", "branding": "n.",
        "collection": "n.", "appreciation": "n.", "connoisseur": "n.", "restoration": "n.",
        "conservation": "n.", "heritage": "n.", "preservation": "n.", "tribute": "n.",
        "monochrome": "adj.", "craze": "n.", "matrix": "n.", "iron": "n.", "clay": "n.",
        "slip": "n.", "body": "n.", "form": "n.", "decoration": "n.", "redesign": "v.",
        "precision": "n."
    };
    const key = word.trim().toLowerCase();
    if (manual[key]) return manual[key];
    if (definitionCN.endsWith('的')) return 'adj.';
    if (definitionCN.endsWith('地')) return 'adv.';
    if (definitionCN.endsWith('化') || definitionCN.startsWith('使')) return 'v.';
    if (key.endsWith('ate') || key.endsWith('fy') || key.endsWith('ize') || key.endsWith('ise')) return 'v.';
    return 'n.';
}

// Check if source file exists
if (!fs.existsSync(sourceFile)) {
    console.error(`Source file not found: ${sourceFile}`);
    process.exit(1);
}

const content = fs.readFileSync(sourceFile, 'utf8');

// Split content by Unit headers
const units = content.split(/\n(?=# Unit \d+:)/);
console.log(`Found ${units.length} potential units in source file.`);

const chaptersList = [];
const vocabularyList = [];

units.forEach((unitContent, index) => {
    if (!unitContent.trim().startsWith('# Unit')) {
        return;
    }

    const lines = unitContent.split('\n');
    const titleLine = lines.find(line => line.startsWith('# Unit'));
    if (!titleLine) return;

    // Parse Unit Number and Title
    const titleMatch = titleLine.match(/# Unit (\d+):\s*(.+)/);
    if (!titleMatch) return;

    const unitNumber = parseInt(titleMatch[1]);
    const title = titleMatch[2].trim();
    const slug = `unit-${unitNumber}-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

    console.log(`Processing Unit ${unitNumber}: ${title} (slug: ${slug})`);

    // Get metadata mapping
    const meta = METADATA[unitNumber] || {
        titleCN: `${title} (中文版)`,
        level: "基础",
        duration: "5周",
        color: "from-cyan-500 to-blue-500",
        icon: "🏺",
        description: `探索 ${title} 的课程内容`
    };

    // Extract Parts
    const parts = [];
    lines.forEach(line => {
        const partMatch = line.match(/^## Part \d+:\s*(.*?)(?:\s*\(\d+\s*minutes?\))?\s*$/i);
        if (partMatch) {
            parts.push(partMatch[1].trim());
        }
    });

    if (parts.length === 0) {
        parts.push("Warm-up", "Ru Ware Background", "Language Focus", "Self-Assessment");
    }

    // Extract Vocabulary from markdown tables
    lines.forEach(line => {
        const trimmed = line.trim();
        if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
            const cells = trimmed.split('|').map(c => c.trim()).filter((c, i, arr) => i > 0 && i < arr.length - 1);
            if (cells.length >= 2) {
                const word = cells[0];
                const definition = cells[1];
                const example = cells[2] || '';
                
                // Skip headers and separators
                if (word.toLowerCase() === 'english' || word.startsWith('---')) {
                    return;
                }
                
                if (word && definition && !word.includes('**') && word.length < 50) {
                    const cleanWord = word.replace(/\*\*+/g, '').trim();
                    const cleanDef = definition.trim();
                    const cleanExample = example.replace(/\*\*+/g, '').trim();
                    
                    const pfx = PHONETICS[cleanWord.toLowerCase()] || `/${cleanWord.toLowerCase()}/`;
                    const pos = guessPartOfSpeech(cleanWord, cleanDef);
                    
                    let diffLevel = "基础";
                    if (unitNumber >= 8) {
                        diffLevel = "高级";
                    } else if (unitNumber >= 4) {
                        diffLevel = "进阶";
                    }

                    if (!vocabularyList.some(v => v.word.toLowerCase() === cleanWord.toLowerCase())) {
                        vocabularyList.push({
                            word: cleanWord,
                            phonetic: pfx,
                            partOfSpeech: pos,
                            definition: cleanDef,
                            example: cleanExample,
                            level: diffLevel
                        });
                    }
                }
            }
        }
    });

    // Construct Frontmatter
    const frontmatter = [
        '---',
        `chapter: ${unitNumber}`,
        `title: ${title}`,
        `titleCN: ${meta.titleCN}`,
        `description: ${meta.description}`,
        `level: ${meta.level}`,
        `duration: ${meta.duration}`,
        `lessons: ${parts.length}`,
        `color: ${meta.color}`,
        `icon: ${meta.icon}`,
        '---',
        ''
    ].join('\n');

    const fileContent = frontmatter + unitContent.trim();
    const outputPath = path.join(outputChaptersDir, `${slug}.md`);
    fs.writeFileSync(outputPath, fileContent, 'utf8');

    // Add to chapters listing
    chaptersList.push({
        id: unitNumber,
        slug: slug,
        title: title,
        titleCN: meta.titleCN,
        description: meta.description,
        level: meta.level,
        duration: meta.duration,
        lessons: parts.length,
        color: meta.color,
        icon: meta.icon,
        parts: parts
    });
});

// Sort chapters by ID
chaptersList.sort((a, b) => a.id - b.id);

// Write chapters.json
const chaptersJsonPath = path.join(outputDataDir, 'chapters.json');
fs.writeFileSync(chaptersJsonPath, JSON.stringify({ chapters: chaptersList }, null, 4), 'utf8');
console.log(`Generated: ${chaptersJsonPath} with ${chaptersList.length} chapters.`);

// Write vocabulary.json
const vocabularyJsonPath = path.join(outputDataDir, 'vocabulary.json');
fs.writeFileSync(vocabularyJsonPath, JSON.stringify({ vocabulary: vocabularyList }, null, 4), 'utf8');
console.log(`Generated: ${vocabularyJsonPath} with ${vocabularyList.length} words.`);

console.log('Content migration and sync complete.');
