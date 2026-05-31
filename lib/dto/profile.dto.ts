import type { ProfileRow } from '@/types/database';

export interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  error: string | null;
  meta?: {
    job_uid: string;
    timestamp: string;
  };
}

export interface ProfileResponseDto {
  id: string;
  user_id: string;
  username: string | null;
  full_name: string | null;
  avatar_url: string | null;
  website: string | null;
  bio: string | null;
  created_at: string;
  updated_at: string;
}

export interface UpdateProfileRequestDto {
  username?: string | null;
  full_name?: string | null;
  avatar_url?: string | null;
  website?: string | null;
  bio?: string | null;
}

export function validateUpdateProfileDto(body: unknown): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (typeof body !== 'object' || body === null) {
    return { valid: false, errors: ['요청 본문이 유효하지 않습니다.'] };
  }

  const dto = body as Record<string, unknown>;
  const allowedKeys = ['username', 'full_name', 'avatar_url', 'website', 'bio'];
  const unknownKeys = Object.keys(dto).filter((k) => !allowedKeys.includes(k));

  if (unknownKeys.length > 0) {
    errors.push(`허용되지 않은 필드: ${unknownKeys.join(', ')}`);
  }

  if (dto.username !== undefined && dto.username !== null) {
    if (typeof dto.username !== 'string') {
      errors.push('username은 문자열이어야 합니다.');
    } else if (dto.username.length > 50) {
      errors.push('username은 50자 이내여야 합니다.');
    } else if (!/^[a-zA-Z0-9_-]+$/.test(dto.username)) {
      errors.push('username은 영문, 숫자, _, - 만 사용 가능합니다.');
    }
  }

  if (dto.full_name !== undefined && dto.full_name !== null) {
    if (typeof dto.full_name !== 'string' || dto.full_name.length > 100) {
      errors.push('full_name은 100자 이내 문자열이어야 합니다.');
    }
  }

  if (dto.bio !== undefined && dto.bio !== null) {
    if (typeof dto.bio !== 'string' || dto.bio.length > 500) {
      errors.push('bio는 500자 이내 문자열이어야 합니다.');
    }
  }

  if (dto.website !== undefined && dto.website !== null) {
    if (typeof dto.website !== 'string') {
      errors.push('website는 문자열이어야 합니다.');
    } else {
      try {
        new URL(dto.website);
      } catch {
        errors.push('website는 유효한 URL이어야 합니다.');
      }
    }
  }

  return { valid: errors.length === 0, errors };
}

export function toProfileResponseDto(row: ProfileRow): ProfileResponseDto {
  return {
    id: row.id,
    user_id: row.user_id,
    username: row.username,
    full_name: row.full_name,
    avatar_url: row.avatar_url,
    website: row.website,
    bio: row.bio,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}
