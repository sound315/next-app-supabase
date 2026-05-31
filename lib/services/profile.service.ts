import type { SupabaseClient } from '@supabase/supabase-js';
import type { UpdateProfileRequestDto, ProfileResponseDto } from '@/lib/dto/profile.dto';
import { toProfileResponseDto } from '@/lib/dto/profile.dto';
import { ProfileRepository } from '@/lib/repositories/profile.repository';
import { SERVICE_UID } from '@/lib/runtime';

export class ProfileService {
  private readonly repo: ProfileRepository;

  constructor(supabase: SupabaseClient<never>) {
    this.repo = new ProfileRepository(supabase);
  }

  async getProfile(userId: string): Promise<ProfileResponseDto> {
    const profile = await this.repo.findByUserId(userId);

    if (!profile) {
      throw new ProfileNotFoundError(userId);
    }

    return toProfileResponseDto(profile);
  }

  async updateProfile(
    userId: string,
    jobUid: string,
    dto: UpdateProfileRequestDto
  ): Promise<ProfileResponseDto> {
    const payload = {
      ...dto,
      service_uid: SERVICE_UID,
      job_uid: jobUid,
    };

    const updated = await this.repo.upsertByUserId(userId, payload);
    return toProfileResponseDto(updated);
  }
}

export class ProfileNotFoundError extends Error {
  readonly statusCode = 404;
  constructor(userId: string) {
    super(`사용자(${userId})의 프로필을 찾을 수 없습니다.`);
    this.name = 'ProfileNotFoundError';
  }
}

export class ProfileForbiddenError extends Error {
  readonly statusCode = 403;
  constructor() {
    super('프로필을 수정할 권한이 없습니다.');
    this.name = 'ProfileForbiddenError';
  }
}
