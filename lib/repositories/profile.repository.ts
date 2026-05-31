import type { SupabaseClient } from '@supabase/supabase-js';
import type { ProfileRow, ProfileUpdate } from '@/types/database';

export class ProfileRepository {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  constructor(private readonly supabase: SupabaseClient<any>) {}

  async findByUserId(userId: string): Promise<ProfileRow | null> {
    const { data, error } = await this.supabase
      .from('profiles')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      throw new Error(`프로필 조회 실패: ${error.message}`);
    }

    return data as ProfileRow;
  }

  async upsertByUserId(
    userId: string,
    payload: Omit<ProfileUpdate, 'id' | 'user_id' | 'created_at'>
  ): Promise<ProfileRow> {
    const { data, error } = await this.supabase
      .from('profiles')
      .upsert({ user_id: userId, ...payload }, { onConflict: 'user_id', ignoreDuplicates: false })
      .select()
      .single();

    if (error) {
      throw new Error(`프로필 저장 실패: ${error.message}`);
    }

    return data as ProfileRow;
  }
}
