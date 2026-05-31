'use client';

import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';

export function LogoutButton() {
  const router = useRouter();

  const logout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    // 서버 컴포넌트 세션 상태를 즉시 갱신 후 이동
    router.refresh();
    router.push('/auth/login');
  };

  return <Button onClick={logout}>Logout</Button>;
}
