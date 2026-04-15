import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 5000)
    const res = await fetch('https://www.utrust.es/rss-feed-405766974461.xml', {
      signal: controller.signal,
      next: { revalidate: 3600 },
    })
    clearTimeout(timeout)
    const text = await res.text()
    return new NextResponse(text, {
      headers: { 'Content-Type': 'application/xml' }
    })
  } catch (err) {
    console.error('RSS fetch error:', err)
    return NextResponse.json({ error: 'Failed to fetch RSS' }, { status: 500 })
  }
}