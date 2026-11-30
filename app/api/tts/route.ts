import { NextRequest, NextResponse } from 'next/server'
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts'

const ALLOWED_VOICES = new Set([
    'en-US-AvaMultilingualNeural',
    'en-US-AndrewMultilingualNeural',
    'en-US-JennyNeural',
    'en-US-GuyNeural',
    'en-GB-SoniaNeural',
])

function formatRate(rate: number): string {
    if (!Number.isFinite(rate) || rate === 1) return '+0%'
    const pct = Math.round((rate - 1) * 100)
    const clamped = Math.max(-50, Math.min(50, pct))
    return clamped >= 0 ? `+${clamped}%` : `${clamped}%`
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json()
        const text = typeof body?.text === 'string' ? body.text.trim() : ''
        const voice = ALLOWED_VOICES.has(body?.voice)
            ? body.voice
            : 'en-US-AvaMultilingualNeural'
        const rate = formatRate(Number(body?.rate) || 1.0)

        if (!text) {
            return NextResponse.json({ error: 'Text is required' }, { status: 400 })
        }

        const safeText = text.slice(0, 1500)
        const tts = new MsEdgeTTS()
        await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3)

        const { audioStream } = tts.toStream(safeText, { rate })
        const chunks: Buffer[] = []
        for await (const chunk of audioStream) {
            chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
        }
        const audioBuffer = Buffer.concat(chunks)

        if (audioBuffer.length === 0) {
            throw new Error('Empty audio stream')
        }

        return new NextResponse(audioBuffer, {
            status: 200,
            headers: {
                'Content-Type': 'audio/mpeg',
                'Content-Length': String(audioBuffer.length),
                'Cache-Control': 'public, max-age=86400',
            },
        })
    } catch (error) {
        console.error('TTS error:', error)
        return NextResponse.json(
            { error: 'TTS synthesis failed' },
            { status: 500 }
        )
    }
}
