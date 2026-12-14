import { get } from '@vercel/blob'
import { type NextRequest, NextResponse } from 'next/server'
import { isMemberPath } from '@/lib/blob'
import { getCurrentUser } from '@/lib/session'

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']

// Every photo belongs to the private three-person group, so any signed-in member may view it.
export async function GET(request: NextRequest) {
  const me = await getCurrentUser()
  if (!me) return new NextResponse('Unauthorized', { status: 401 })

  const pathname = request.nextUrl.searchParams.get('pathname')
  if (!isMemberPath(pathname)) return new NextResponse('Not found', { status: 404 })

  try {
    const result = await get(pathname, {
      access: 'private',
      ifNoneMatch: request.headers.get('if-none-match') ?? undefined,
    })
    if (!result) return new NextResponse('Not found', { status: 404 })

    if (result.statusCode === 304) {
      return new NextResponse(null, {
        status: 304,
        headers: { ETag: result.blob.etag, 'Cache-Control': 'private, no-cache' },
      })
    }

    if (!IMAGE_TYPES.includes(result.blob.contentType)) {
      return new NextResponse('Not found', { status: 404 })
    }

    return new NextResponse(result.stream, {
      headers: {
        'Content-Type': result.blob.contentType,
        'X-Content-Type-Options': 'nosniff',
        ETag: result.blob.etag,
        'Cache-Control': 'private, no-cache',
      },
    })
  } catch (error) {
    console.error('Error serving file:', error)
    return new NextResponse('Error', { status: 500 })
  }
}
