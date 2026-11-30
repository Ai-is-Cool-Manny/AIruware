import { getAllVocabulary } from '@/lib/content'
import { NextResponse } from 'next/server'

export async function GET() {
    try {
        const vocabulary = getAllVocabulary()
        return NextResponse.json({ vocabulary })
    } catch (error) {
        console.error('Error extracting vocabulary:', error)
        return NextResponse.json({ vocabulary: [] }, { status: 500 })
    }
}
