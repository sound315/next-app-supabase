import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { ProfileService, ProfileNotFoundError } from '@/lib/services/profile.service';
import { ProfileForm } from './profile-form';
import type { ProfileResponseDto } from '@/lib/dto/profile.dto';

export default async function ProfilePage() {
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: authData, error } = await (supabase.auth as any).getUser();

  if (error || !authData.user) {
    redirect('/auth/login');
  }

  const service = new ProfileService(supabase);
  let initialProfile: ProfileResponseDto | null = null;

  try {
    initialProfile = await service.getProfile(authData.user.id);
  } catch (err) {
    if (!(err instanceof ProfileNotFoundError)) {
      throw err;
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-12 px-4 py-8">
      <div>
        <h1 className="mb-2 text-3xl font-bold">프로필 설정</h1>
        <p className="text-sm text-muted-foreground">프로필 정보를 수정할 수 있습니다.</p>
      </div>
      <ProfileForm initialProfile={initialProfile} userEmail={authData.user.email ?? ''} />
    </div>
  );
}
