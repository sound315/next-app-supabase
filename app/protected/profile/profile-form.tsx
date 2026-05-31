'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { ProfileResponseDto } from '@/lib/dto/profile.dto';

interface ProfileFormProps {
  initialProfile: ProfileResponseDto | null;
  userEmail: string;
}

export function ProfileForm({ initialProfile, userEmail }: ProfileFormProps) {
  const [form, setForm] = useState({
    username: initialProfile?.username ?? '',
    full_name: initialProfile?.full_name ?? '',
    avatar_url: initialProfile?.avatar_url ?? '',
    website: initialProfile?.website ?? '',
    bio: initialProfile?.bio ?? '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage(null);

    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const json = await res.json();

      if (!json.success) {
        setMessage({ type: 'error', text: json.error ?? '저장 실패' });
      } else {
        setMessage({ type: 'success', text: '프로필이 저장되었습니다.' });
      }
    } catch {
      setMessage({ type: 'error', text: '네트워크 오류가 발생했습니다.' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>내 프로필</CardTitle>
        <CardDescription>{userEmail}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <div className="grid gap-2">
            <Label htmlFor="username">사용자명 (username)</Label>
            <Input
              id="username"
              name="username"
              value={form.username}
              onChange={handleChange}
              placeholder="my_username"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="full_name">이름</Label>
            <Input
              id="full_name"
              name="full_name"
              value={form.full_name}
              onChange={handleChange}
              placeholder="홍길동"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="website">웹사이트</Label>
            <Input
              id="website"
              name="website"
              type="url"
              value={form.website}
              onChange={handleChange}
              placeholder="https://example.com"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="avatar_url">프로필 사진 URL</Label>
            <Input
              id="avatar_url"
              name="avatar_url"
              value={form.avatar_url}
              onChange={handleChange}
              placeholder="https://..."
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="bio">소개</Label>
            <textarea
              id="bio"
              name="bio"
              value={form.bio}
              onChange={handleChange}
              placeholder="자기소개를 입력하세요 (500자 이내)"
              maxLength={500}
              rows={4}
              className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>

          {message && (
            <p
              className={`text-sm ${message.type === 'success' ? 'text-green-600' : 'text-red-500'}`}
            >
              {message.text}
            </p>
          )}

          <Button type="submit" disabled={isLoading}>
            {isLoading ? '저장 중...' : '저장'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
