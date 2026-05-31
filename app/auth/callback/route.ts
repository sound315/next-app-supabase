import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { type NextRequest } from 'next/server';

// Google OAuth 인증 후 Supabase가 리디렉션하는 콜백 엔드포인트
// PKCE 플로우: code를 session으로 교환
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  // 인증 성공 후 이동할 경로 (기본값: /protected)
  const next = searchParams.get('next') ?? '/protected';

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }

    console.error('[auth/callback] 코드 교환 실패:', error.message);
    return NextResponse.redirect(`${origin}/auth/error?error=${encodeURIComponent(error.message)}`);
  }

  // code가 없는 경우 에러 페이지로 이동
  return NextResponse.redirect(`${origin}/auth/error?error=No+authorization+code`);
}
