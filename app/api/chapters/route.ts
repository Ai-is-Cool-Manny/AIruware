import { getAllChapters } from '@/lib/content'
import { NextResponse } from 'next/server'

export async function GET() {
    try {
        const chapters = getAllChapters()
        return NextResponse.json({ chapters })
    } catch (error) {
        console.error('Error fetching chapters:', error)
        return NextResponse.json({ chapters: [] }, { status: 500 })
    }
}
