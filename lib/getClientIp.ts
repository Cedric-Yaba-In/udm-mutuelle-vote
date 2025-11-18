import { NextRequest } from 'next/server'

export function getClientIp(request: NextRequest): string {
  // Vérifier les headers de proxy (Vercel, Cloudflare, etc.)
  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) {
    return forwarded.split(',')[0].trim()
  }

  const realIp = request.headers.get('x-real-ip')
  if (realIp) {
    return realIp
  }

  // Fallback pour développement local
  return request.ip || '127.0.0.1'
}