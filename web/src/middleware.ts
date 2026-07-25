import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const rateLimitMap = new Map<string, number>();

export function middleware(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith('/api/submit')) {
    // Récupération de l'IP via les headers
    const ip = request.headers.get('x-forwarded-for') ?? 'unknown';
    
    const now = Date.now();
    const lastSubmission = rateLimitMap.get(ip);
    
    // Limite: 1 soumission par minute
    if (lastSubmission && now - lastSubmission < 60000) {
      return NextResponse.json(
        { ok: false, error: "Trop de requêtes. Veuillez patienter une minute avant de réessayer." },
        { status: 429 }
      );
    }
    
    rateLimitMap.set(ip, now);
  }

  return NextResponse.next();
}

export const config = {
  matcher: '/api/submit',
};
