'use client'

export type VoiceId =
    | 'en-US-AvaMultilingualNeural'
    | 'en-US-AndrewMultilingualNeural'
    | 'en-US-JennyNeural'
    | 'en-US-GuyNeural'
    | 'en-GB-SoniaNeural'

export interface TtsState {
    status: 'idle' | 'loading' | 'playing'
    currentChunk: number
    totalChunks: number
}

let activeAudio: HTMLAudioElement | null = null
let activeAbort: AbortController | null = null
let activeStopFlag = false

/**
 * Split English text into natural chunks (~320 chars) at sentence boundaries
 */
export function splitIntoSpeechChunks(text: string, maxLen = 320): string[] {
    const cleaned = text.replace(/\s+/g, ' ').trim()
    if (!cleaned) return []

    const sentences = cleaned.match(/[^.!?]+[.!?]+(?:\s|$)|[^.!?]+$/g) || [cleaned]
    const chunks: string[] = []
    let buf = ''

    for (const rawSentence of sentences) {
        const s = rawSentence.trim()
        if (!s) continue
        if (buf.length + s.length + 1 <= maxLen) {
            buf = buf ? `${buf} ${s}` : s
        } else {
            if (buf) chunks.push(buf)
            if (s.length <= maxLen) {
                buf = s
            } else {
                // Split very long sentence by commas or length
                const parts = s.split(/(?<=,)\s+/)
                let sub = ''
                for (const p of parts) {
                    if (sub.length + p.length + 1 <= maxLen) {
                        sub = sub ? `${sub} ${p}` : p
                    } else {
                        if (sub) chunks.push(sub)
                        sub = p.slice(0, maxLen)
                    }
                }
                buf = sub
            }
        }
    }
    if (buf) chunks.push(buf)
    return chunks
}

/**
 * Extract clean, readable English text from section markdown
 */
export function extractEnglishForSpeech(markdown: string): string {
    return markdown
        .replace(/```[\s\S]*?```/g, ' ')
        .replace(/\|[^\n]*\|/g, ' ') // skip markdown tables
        .replace(/_{3,}/g, ' blank ') // replace fill-in-the-blank lines
        .replace(/[#*`>~]/g, ' ')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .replace(/[（(][^）)]*[\u4e00-\u9fa5]+[^）)]*[）)]/g, ' ') // remove parenthetical Chinese notes
        .replace(/[\u4e00-\u9fa5，。！？；：“”‘’【】《》、]/g, ' ') // remove Chinese chars
        .replace(/\s+/g, ' ')
        .trim()
}

export function stopNaturalSpeech() {
    activeStopFlag = true
    if (activeAbort) {
        activeAbort.abort()
        activeAbort = null
    }
    if (activeAudio) {
        activeAudio.pause()
        activeAudio.src = ''
        activeAudio = null
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel()
    }
}

function speakChunkWithWebSpeech(text: string, rate: number): Promise<void> {
    return new Promise((resolve, reject) => {
        if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
            reject(new Error('No speechSynthesis'))
            return
        }
        window.speechSynthesis.cancel()
        const utterance = new SpeechSynthesisUtterance(text.slice(0, 180))
        utterance.lang = 'en-US'
        utterance.rate = rate
        const voices = window.speechSynthesis.getVoices()
        const preferred =
            voices.find(v => v.lang.startsWith('en') && v.name.includes('Natural')) ||
            voices.find(v => v.lang === 'en-US') ||
            voices.find(v => v.lang.startsWith('en'))
        if (preferred) utterance.voice = preferred
        utterance.onend = () => resolve()
        utterance.onerror = () => resolve()
        window.speechSynthesis.speak(utterance)
    })
}

async function fetchChunkBlobUrl(
    text: string,
    voice: VoiceId,
    rate: number,
    signal: AbortSignal
): Promise<string> {
    const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, voice, rate }),
        signal,
    })
    if (!res.ok) throw new Error('TTS API failed')
    const blob = await res.blob()
    return URL.createObjectURL(blob)
}

function playBlobUrl(url: string): Promise<void> {
    return new Promise((resolve, reject) => {
        const audio = new Audio(url)
        activeAudio = audio
        audio.onended = () => {
            URL.revokeObjectURL(url)
            if (activeAudio === audio) activeAudio = null
            resolve()
        }
        audio.onerror = () => {
            URL.revokeObjectURL(url)
            if (activeAudio === audio) activeAudio = null
            reject(new Error('Audio playback failed'))
        }
        audio.play().catch(err => {
            URL.revokeObjectURL(url)
            if (activeAudio === audio) activeAudio = null
            reject(err)
        })
    })
}

export async function playNaturalSpeech(
    text: string,
    options?: {
        voice?: VoiceId
        rate?: number
        onStateChange?: (state: TtsState) => void
    }
) {
    stopNaturalSpeech()
    activeStopFlag = false

    const voice: VoiceId = options?.voice || 'en-US-AvaMultilingualNeural'
    const rate = options?.rate || 1.0
    const onStateChange = options?.onStateChange

    const chunks = splitIntoSpeechChunks(text)
    if (chunks.length === 0) {
        onStateChange?.({ status: 'idle', currentChunk: 0, totalChunks: 0 })
        return
    }

    const controller = new AbortController()
    activeAbort = controller

    let nextPrefetch: Promise<string> | null = null

    try {
        for (let i = 0; i < chunks.length; i++) {
            if (activeStopFlag) break

            onStateChange?.({
                status: 'loading',
                currentChunk: i + 1,
                totalChunks: chunks.length,
            })

            try {
                const urlPromise =
                    nextPrefetch ||
                    fetchChunkBlobUrl(chunks[i], voice, rate, controller.signal)
                nextPrefetch = null

                const blobUrl = await urlPromise
                if (activeStopFlag) {
                    URL.revokeObjectURL(blobUrl)
                    break
                }

                // Pre-fetch next chunk while current chunk plays
                if (i + 1 < chunks.length) {
                    nextPrefetch = fetchChunkBlobUrl(
                        chunks[i + 1],
                        voice,
                        rate,
                        controller.signal
                    ).catch(() => '')
                }

                onStateChange?.({
                    status: 'playing',
                    currentChunk: i + 1,
                    totalChunks: chunks.length,
                })

                await playBlobUrl(blobUrl)
            } catch {
                if (activeStopFlag) break
                // Graceful fallback to browser Web Speech API
                onStateChange?.({
                    status: 'playing',
                    currentChunk: i + 1,
                    totalChunks: chunks.length,
                })
                await speakChunkWithWebSpeech(chunks[i], rate)
            }
        }
    } finally {
        if (!activeStopFlag) {
            onStateChange?.({ status: 'idle', currentChunk: 0, totalChunks: 0 })
        }
    }
}
