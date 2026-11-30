'use client'

import { useEffect, useRef, useState } from 'react'
import {
    playNaturalSpeech,
    stopNaturalSpeech,
    extractEnglishForSpeech,
    type VoiceId,
    type TtsState,
} from '@/lib/tts-player'

interface SectionAudioPlayerProps {
    slug: string
    sectionId: string
    hasPreGenerated: boolean
    fallbackMarkdown: string
}

function formatTime(sec: number): string {
    if (!Number.isFinite(sec) || sec < 0) return '00:00'
    const m = Math.floor(sec / 60)
    const s = Math.floor(sec % 60)
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export default function SectionAudioPlayer({
    slug,
    sectionId,
    hasPreGenerated,
    fallbackMarkdown,
}: SectionAudioPlayerProps) {
    const audioRef = useRef<HTMLAudioElement | null>(null)
    const [isPlaying, setIsPlaying] = useState(false)
    const [currentTime, setCurrentTime] = useState(0)
    const [duration, setDuration] = useState(0)
    const [rate, setRate] = useState(1.0)
    const [voice, setVoice] = useState<VoiceId>('en-US-AvaMultilingualNeural')
    const [ttsState, setTtsState] = useState<TtsState>({
        status: 'idle',
        currentChunk: 0,
        totalChunks: 0,
    })

    const staticSrc = `/audio/${slug}/${sectionId}.mp3`

    // Reset playback when section changes
    useEffect(() => {
        if (audioRef.current) {
            audioRef.current.pause()
            audioRef.current.currentTime = 0
        }
        setIsPlaying(false)
        setCurrentTime(0)
        setDuration(0)
        stopNaturalSpeech()
        setTtsState({ status: 'idle', currentChunk: 0, totalChunks: 0 })
    }, [slug, sectionId])

    useEffect(() => {
        if (audioRef.current) {
            audioRef.current.playbackRate = rate
        }
    }, [rate])

    useEffect(() => {
        return () => {
            stopNaturalSpeech()
        }
    }, [])

    const toggleStaticPlay = () => {
        const audio = audioRef.current
        if (!audio) return
        if (isPlaying) {
            audio.pause()
            setIsPlaying(false)
        } else {
            audio.playbackRate = rate
            audio.play().then(() => setIsPlaying(true)).catch(() => {})
        }
    }

    const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
        const t = Number(e.target.value)
        if (audioRef.current) {
            audioRef.current.currentTime = t
            setCurrentTime(t)
        }
    }

    const toggleFallbackSpeech = () => {
        if (ttsState.status !== 'idle') {
            stopNaturalSpeech()
            setTtsState({ status: 'idle', currentChunk: 0, totalChunks: 0 })
            return
        }
        const cleanEnglish = extractEnglishForSpeech(fallbackMarkdown)
        if (!cleanEnglish) return
        playNaturalSpeech(cleanEnglish, {
            voice,
            rate,
            onStateChange: setTtsState,
        })
    }

    if (hasPreGenerated) {
        return (
            <div className="flex flex-wrap items-center gap-2 bg-ruware-sky-50 border border-ruware-sky-200 px-3 py-1.5 rounded-xl">
                <audio
                    ref={audioRef}
                    src={staticSrc}
                    preload="metadata"
                    onLoadedMetadata={e => setDuration(e.currentTarget.duration)}
                    onTimeUpdate={e => setCurrentTime(e.currentTarget.currentTime)}
                    onEnded={() => setIsPlaying(false)}
                />
                <button
                    onClick={toggleStaticPlay}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                        isPlaying
                            ? 'bg-ruware-sky-600 text-white'
                            : 'bg-white text-ruware-sky-700 hover:bg-ruware-sky-100 shadow-sm'
                    }`}
                >
                    {isPlaying ? '⏸ 暂停朗读' : '▶️ 播放课文音频'}
                </button>

                <div className="flex items-center gap-2 min-w-[140px]">
                    <input
                        type="range"
                        min={0}
                        max={duration || 1}
                        step={0.5}
                        value={currentTime}
                        onChange={handleSeek}
                        className="w-24 sm:w-32 accent-ruware-sky-600 cursor-pointer"
                        aria-label="音频进度"
                    />
                    <span className="text-[11px] text-ruware-kiln-600 font-mono">
                        {formatTime(currentTime)}/{formatTime(duration)}
                    </span>
                </div>

                <select
                    value={rate}
                    onChange={e => setRate(Number(e.target.value))}
                    className="bg-white border border-ruware-clay-200 rounded-md text-xs text-ruware-kiln-700 px-1.5 py-0.5 outline-none"
                    title="播放倍速"
                >
                    <option value={0.8}>0.8x</option>
                    <option value={1.0}>1.0x</option>
                    <option value={1.2}>1.2x</option>
                </select>
            </div>
        )
    }

    return (
        <div className="flex flex-wrap items-center gap-1 bg-ruware-clay-100 p-1 rounded-xl">
            <button
                onClick={toggleFallbackSpeech}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    ttsState.status !== 'idle'
                        ? 'bg-red-500 text-white'
                        : 'bg-white text-ruware-kiln-700 hover:text-ruware-sky-600 shadow-sm'
                }`}
            >
                {ttsState.status === 'loading'
                    ? `⏳ 合成 (${ttsState.currentChunk}/${ttsState.totalChunks}) · 停止`
                    : ttsState.status === 'playing'
                      ? `⏹ 朗读中 (${ttsState.currentChunk}/${ttsState.totalChunks})`
                      : '🎙️ 实时语音朗读'}
            </button>
            <select
                value={voice}
                onChange={e => setVoice(e.target.value as VoiceId)}
                className="bg-transparent text-xs text-ruware-kiln-600 px-1.5 py-1 outline-none"
                title="朗读音色"
            >
                <option value="en-US-AvaMultilingualNeural">Ava (自然女声)</option>
                <option value="en-US-AndrewMultilingualNeural">Andrew (自然男声)</option>
                <option value="en-GB-SoniaNeural">Sonia (英式女声)</option>
            </select>
            <select
                value={rate}
                onChange={e => setRate(Number(e.target.value))}
                className="bg-transparent text-xs text-ruware-kiln-600 px-1.5 py-1 outline-none"
                title="朗读语速"
            >
                <option value={0.8}>0.8x</option>
                <option value={1.0}>1.0x</option>
                <option value={1.2}>1.2x</option>
            </select>
        </div>
    )
}
