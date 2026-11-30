const fs = require('fs');
const path = require('path');
const matter = require('gray-matter');
const { MsEdgeTTS, OUTPUT_FORMAT } = require('msedge-tts');

const CHAPTERS_DIR = path.join(__dirname, '../content/chapters');
const AUDIO_ROOT = path.join(__dirname, '../public/audio');
const VOICE = process.env.TTS_VOICE || 'en-US-AvaMultilingualNeural';

function slugifyHeading(title) {
    return (
        title
            .toLowerCase()
            .replace(/<[^>]+>/g, '')
            .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, '-')
            .replace(/^-|-$/g, '') || 'section'
    );
}

/**
 * Clean markdown into natural, well-paced English prose with proper pauses
 */
function cleanMarkdownForNaturalSpeech(markdown) {
    const lines = markdown.replace(/\r\n/g, '\n').split('\n');
    const outLines = [];
    let inCodeBlock = false;

    for (const rawLine of lines) {
        let line = rawLine.trim();
        if (line.startsWith('```')) {
            inCodeBlock = !inCodeBlock;
            continue;
        }
        if (inCodeBlock) continue;
        if (!line || line === '---' || line === '***') continue;
        // Skip markdown table rows
        if (line.startsWith('|')) continue;

        // Check if heading -> add period so TTS pauses naturally after heading
        const headingMatch = line.match(/^#{1,6}\s+(.+)$/);
        if (headingMatch) {
            line = headingMatch[1].trim();
            if (!/[.!?]$/.test(line)) line += '.';
        }

        // Remove markdown links, bold/italic, inline code, list bullets
        line = line
            .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
            .replace(/[*_`>~]/g, '')
            .replace(/^\s*[-•]\s+/, '')
            .replace(/^\s*(\d+)\.\s+/, '$1. ')
            .replace(/_{3,}/g, ' blank ')
            // Remove parenthetical Chinese translations/notes
            .replace(/[（(][^）)]*[\u4e00-\u9fa5]+[^）)]*[）)]/g, '')
            // Remove standalone Chinese characters & Chinese punctuation
            .replace(/[\u4e00-\u9fa5，。！？；：“”‘’【】《》、]/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();

        // Skip lines that have fewer than 2 English letters
        const alphaCount = (line.match(/[a-zA-Z]/g) || []).length;
        if (alphaCount < 3) continue;

        if (!/[.!?:;]$/.test(line)) {
            line += '.';
        }
        outLines.push(line);
    }

    return outLines.join('\n').trim();
}

function splitTextForEdgeTts(text, maxLen = 700) {
    if (text.length <= maxLen) return [text];
    const paragraphs = text.split('\n');
    const chunks = [];
    let buf = '';
    for (const p of paragraphs) {
        if ((buf + '\n' + p).length <= maxLen) {
            buf = buf ? buf + '\n' + p : p;
        } else {
            if (buf) chunks.push(buf);
            buf = p.slice(0, maxLen);
        }
    }
    if (buf) chunks.push(buf);
    return chunks;
}

function parseH2Sections(content) {
    const lines = content.replace(/\r\n/g, '\n').split('\n');
    const sections = [];
    let current = null;
    let inCodeBlock = false;
    const idCounts = new Map();

    const nextUniqueId = (title) => {
        const base = slugifyHeading(title);
        const count = (idCounts.get(base) || 0) + 1;
        idCounts.set(base, count);
        return count === 1 ? base : `${base}-${count}`;
    };

    for (const line of lines) {
        if (line.trim().startsWith('```')) inCodeBlock = !inCodeBlock;
        const h2Match = !inCodeBlock ? line.match(/^##\s+(.+)$/) : null;
        if (h2Match) {
            if (current) {
                sections.push({
                    id: current.id,
                    title: current.title,
                    markdown: current.lines.join('\n'),
                });
            }
            const title = h2Match[1].trim();
            current = { id: nextUniqueId(title), title, lines: [line] };
        } else if (current) {
            current.lines.push(line);
        }
    }
    if (current) {
        sections.push({
            id: current.id,
            title: current.title,
            markdown: current.lines.join('\n'),
        });
    }
    return sections;
}

async function synthesizeToBuffer(text) {
    const chunks = splitTextForEdgeTts(text);
    const buffers = [];
    for (const chunk of chunks) {
        let lastErr;
        for (let attempt = 1; attempt <= 3; attempt++) {
            try {
                const tts = new MsEdgeTTS();
                await tts.setMetadata(VOICE, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
                const { audioStream } = tts.toStream(chunk);
                const partChunks = [];
                for await (const c of audioStream) {
                    partChunks.push(Buffer.isBuffer(c) ? c : Buffer.from(c));
                }
                buffers.push(Buffer.concat(partChunks));
                lastErr = null;
                break;
            } catch (err) {
                lastErr = err;
                await new Promise((r) => setTimeout(r, 800 * attempt));
            }
        }
        if (lastErr) throw lastErr;
    }
    return Buffer.concat(buffers);
}

async function main() {
    if (!fs.existsSync(AUDIO_ROOT)) {
        fs.mkdirSync(AUDIO_ROOT, { recursive: true });
    }

    const files = fs.readdirSync(CHAPTERS_DIR).filter((f) => f.endsWith('.md')).sort();
    const manifest = {};
    let generatedCount = 0;
    let skippedCount = 0;

    const tasks = [];
    for (const file of files) {
        const slug = file.replace(/\.md$/, '');
        const raw = fs.readFileSync(path.join(CHAPTERS_DIR, file), 'utf8');
        const { content } = matter(raw);
        const sections = parseH2Sections(content);
        const unitDir = path.join(AUDIO_ROOT, slug);
        if (!fs.existsSync(unitDir)) fs.mkdirSync(unitDir, { recursive: true });

        manifest[slug] = [];

        for (const sec of sections) {
            const lowerTitle = sec.title.toLowerCase();
            if (lowerTitle.includes('answer key') || lowerTitle.includes("teacher's notes")) {
                continue;
            }

            const cleanText = cleanMarkdownForNaturalSpeech(sec.markdown);
            if (!cleanText || cleanText.length < 20) continue;

            const outFile = path.join(unitDir, `${sec.id}.mp3`);
            manifest[slug].push(sec.id);

            if (fs.existsSync(outFile) && fs.statSync(outFile).size > 1000) {
                skippedCount++;
                continue;
            }
            tasks.push({ slug, id: sec.id, cleanText, outFile });
        }
    }

    const CONCURRENCY = 4;
    let idx = 0;
    async function worker() {
        while (idx < tasks.length) {
            const t = tasks[idx++];
            try {
                const buf = await synthesizeToBuffer(t.cleanText);
                fs.writeFileSync(t.outFile, buf);
                generatedCount++;
                console.log(`[OK] ${t.slug}/${t.id}.mp3 (${(buf.length / 1024).toFixed(1)} KB)`);
            } catch (err) {
                console.error(`[ERR] ${t.slug}/${t.id}:`, err.message);
            }
        }
    }
    await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));

    fs.writeFileSync(
        path.join(AUDIO_ROOT, 'manifest.json'),
        JSON.stringify(manifest, null, 2),
        'utf8'
    );
    console.log(`\nDone! Generated: ${generatedCount}, Skipped existing: ${skippedCount}`);
}

main();
