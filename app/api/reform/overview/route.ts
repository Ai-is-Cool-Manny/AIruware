import { NextResponse } from 'next/server'
import { getOverviewStats } from '@/lib/reform-storage'

export const dynamic = 'force-dynamic'

export async function GET() {
    try {
        const stats = await getOverviewStats()
        return NextResponse.json(stats)
    } catch (error) {
        console.error('Reform overview error:', error)
        return NextResponse.json(
            { error: '加载教改专区统计失败' },
            { status: 500 }
        )
    }
}
