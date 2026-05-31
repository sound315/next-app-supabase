---
name: project-structure
description: next-app-supabase 프로젝트의 핵심 파일 구조, Supabase 설정, 인증 흐름 정보
metadata:
  type: project
---

## 프로젝트 기본 정보

- Next.js 15 (App Router) + Supabase + TypeScript + Tailwind CSS + shadcn/ui
- 패키지: `@supabase/ssr@0.10.x`, `@supabase/supabase-js@2.106.x`

## Supabase 클라이언트

- 서버용: `lib/supabase/server.ts` → `createClient()` (async, cookies 사용)
- 클라이언트용: `lib/supabase/client.ts` → `createClient()` (sync, browser)
- 미들웨어 대리자: `lib/supabase/proxy.ts` → `updateSession()` (세션 갱신, `getClaims()` 사용)

## 인증 라우트

- 로그인: `app/auth/login/page.tsx` → `components/login-form.tsx`
- 회원가입: `app/auth/sign-up/page.tsx` → `components/sign-up-form.tsx`
- 이메일 OTP 확인: `app/auth/confirm/route.ts` (token_hash + verifyOtp)
- OAuth 콜백: `app/auth/callback/route.ts` (code + exchangeCodeForSession, PKCE)
- 에러: `app/auth/error/page.tsx`
- 비밀번호 재설정: `app/auth/forgot-password/`, `app/auth/update-password/`
- 로그인 성공 후 리디렉션: `/protected`

## DB 테이블

- `profiles`: user_id(UUID, FK→auth.users), username, full_name, avatar_url, website, bio, service_uid, job_uid, created_at, updated_at
- `instruments`: id(bigint), name(text) — 샘플 데이터

## 레이어드 아키텍처

- `app/api/<resource>/route.ts` — Route Handler
- `lib/services/<resource>.service.ts` — 비즈니스 로직
- `lib/repositories/<resource>.repository.ts` — Supabase 쿼리
- `lib/dto/<resource>.dto.ts` — 입력 검증 + 응답 변환
- `types/database.ts` — DB 타입 정의 (수동 유지, ProfileRow/Insert/Update 등)

## 알려진 이슈

- `@supabase/auth-js` 패키지 설치 시 .d.ts 파일 누락 문제 발생 가능 → `rm -rf node_modules/@supabase/auth-js && npm install`로 해결
- `ProfileRepository`에서 `SupabaseClient<any>` 사용 (Supabase 타입 추론 한계로 인해 불가피)

**Why:** auth-js 패키지가 npm 캐시 문제로 .d.ts 없이 설치된 상황이 발생했고, 단순 `npm install`로는 해결 안 되고 해당 패키지만 삭제 후 재설치 필요.
**How to apply:** typecheck 시 SupabaseAuthClient 메서드 not exist 에러가 나오면 위 방법으로 해결.
