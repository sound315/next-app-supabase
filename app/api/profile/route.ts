import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { ProfileService, ProfileNotFoundError } from '@/lib/services/profile.service';
import {
  validateUpdateProfileDto,
  type ApiResponse,
  type UpdateProfileRequestDto,
} from '@/lib/dto/profile.dto';

function makeJobUid(): string {
  return crypto.randomUUID();
}

function successResponse<T>(data: T, jobUid: string, status = 200): NextResponse<ApiResponse<T>> {
  return NextResponse.json(
    {
      success: true,
      data,
      error: null,
      meta: { job_uid: jobUid, timestamp: new Date().toISOString() },
    },
    { status }
  );
}

function errorResponse(
  message: string,
  jobUid: string,
  status: number
): NextResponse<ApiResponse<null>> {
  return NextResponse.json(
    {
      success: false,
      data: null,
      error: message,
      meta: { job_uid: jobUid, timestamp: new Date().toISOString() },
    },
    { status }
  );
}

export async function GET(): Promise<NextResponse<ApiResponse<unknown>>> {
  const jobUid = makeJobUid();

  try {
    const supabase = await createClient();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: authData, error: authError } = await (supabase.auth as any).getUser();

    if (authError || !authData?.user) {
      return errorResponse('인증이 필요합니다.', jobUid, 401);
    }

    const service = new ProfileService(supabase);
    const profile = await service.getProfile(authData.user.id);

    return successResponse(profile, jobUid);
  } catch (err) {
    if (err instanceof ProfileNotFoundError) {
      return errorResponse(err.message, jobUid, err.statusCode);
    }
    console.error('[GET /api/profile]', err);
    return errorResponse('서버 내부 오류가 발생했습니다.', jobUid, 500);
  }
}

export async function PUT(request: NextRequest): Promise<NextResponse<ApiResponse<unknown>>> {
  const jobUid = makeJobUid();

  try {
    const supabase = await createClient();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: authData, error: authError } = await (supabase.auth as any).getUser();

    if (authError || !authData?.user) {
      return errorResponse('인증이 필요합니다.', jobUid, 401);
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return errorResponse('요청 본문을 파싱할 수 없습니다.', jobUid, 400);
    }

    const { valid, errors } = validateUpdateProfileDto(body);
    if (!valid) {
      return errorResponse(errors.join(' | '), jobUid, 422);
    }

    const service = new ProfileService(supabase);
    const updated = await service.updateProfile(
      authData.user.id,
      jobUid,
      body as UpdateProfileRequestDto
    );

    return successResponse(updated, jobUid);
  } catch (err) {
    console.error('[PUT /api/profile]', err);
    return errorResponse('서버 내부 오류가 발생했습니다.', jobUid, 500);
  }
}
