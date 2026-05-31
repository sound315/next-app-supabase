# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 프로젝트 개요

Next.js 15 (App Router) + Supabase 기반 개인 개발 블로그. Notion API를 CMS로 활용하여 Notion에서 작성한 글이 블로그에 자동 반영된다. Vercel 배포 환경.

**현재 구현 상태**: Phase 1~3 완료, Phase 4(SEO/UX) 및 Phase 8(문의 폼) 진행 중.

## 명령어

```bash
npm run dev      # 개발 서버 (webpack 모드)
npm run build    # 프로덕션 빌드
npm run start    # 프로덕션 서버
npm run lint     # ESLint 검사
```

테스트 프레임워크 미설정. 타입 검사: `npx tsc --noEmit`

## 아키텍처

### 레이어드 아키텍처 (API 라우트 기준)

```
Route Handler (app/api/) → Service (lib/services/) → Repository (lib/repositories/) → Supabase
```

- **DTO** (`lib/dto/`): 요청/응답 형식 정의 및 유효성 검사. `validateXxxDto()` + `toXxxResponseDto()` 패턴.
- **Repository** (`lib/repositories/`): Supabase 쿼리 직접 실행. `SupabaseClient`를 생성자 주입으로 받음.
- **Service** (`lib/services/`): 비즈니스 로직. Repository를 조합하고 `SERVICE_UID` / `job_uid`를 주입.
- **Route Handler** (`app/api/`): 인증 확인 → DTO 검증 → Service 호출 → 일관된 응답 포맷 반환.

### API 응답 형식 (반드시 준수)

```ts
interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  error: string | null;
  meta?: { job_uid: string; timestamp: string };
}
```

### DB 규칙

모든 테이블에 `service_uid`와 `job_uid` 컬럼 필수:

- `service_uid`: `lib/runtime.ts`의 `SERVICE_UID` (서비스 기동 시 1회 생성)
- `job_uid`: 매 요청마다 `crypto.randomUUID()`로 생성

### Supabase 클라이언트

- **서버 컴포넌트 / Route Handler**: `lib/supabase/server.ts`의 `createClient()` — 함수 내부에서 매번 새로 생성 (전역 변수 금지)
- **클라이언트 컴포넌트**: `lib/supabase/client.ts`의 `createClient()`
- **세션 갱신**: `proxy.ts` (Next.js proxy 역할)

### 인증 흐름

`app/auth/` 하위 페이지들이 Supabase Auth 처리. `/protected/*` 경로는 인증 필요 — `app/protected/layout.tsx`에서 리다이렉트.

### 타입 정의

`types/database.ts`에 Supabase 테이블 스키마 수동 유지. 새 테이블 추가 시 이 파일도 업데이트.

## 환경 변수

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
NOTION_API_KEY=
NOTION_DATABASE_ID=
NOTION_ITEMS_DATABASE_ID=
```

## 새 API 엔드포인트 추가 패턴

`/new-api <리소스명>` 커맨드를 사용하거나, 아래 순서로 직접 작성:

1. `types/database.ts` — DB 타입 추가
2. `lib/dto/<resource>.dto.ts` — DTO + validate + toDto 함수
3. `lib/repositories/<resource>.repository.ts` — Supabase 쿼리
4. `lib/services/<resource>.service.ts` — 비즈니스 로직 + 커스텀 에러 클래스
5. `app/api/<resource>/route.ts` — Route Handler

## 주요 문서

- `docs/PRD.md` — 기능 명세 및 Notion DB 구조
- `docs/ROADMAP.md` — Phase별 개발 현황 및 체크리스트
