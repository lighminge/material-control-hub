import { useState } from 'react';
import { login, type SessionUser } from '@/lib/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Boxes, AlertCircle } from 'lucide-react';

export default function Login({ onSuccess }: { onSuccess: (u: SessionUser) => void }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      setError('請輸入帳號及密碼');
      return;
    }
    setLoading(true);
    setError('');
    try {
      onSuccess(await login(username, password));
    } catch (err: any) {
      setError(err?.message || '登入失敗，請檢查網路連線後再試');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative soft pastel clay spheres */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-20 -left-20 w-72 h-72 rounded-full opacity-70"
        style={{
          background: 'radial-gradient(circle at 35% 35%, #ffd9c4, #f5a382)',
          boxShadow: 'inset -14px -14px 28px rgba(196, 98, 60, 0.25), 0 24px 48px rgba(196, 120, 84, 0.2)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -bottom-24 -right-20 w-80 h-80 rounded-full opacity-65"
        style={{
          background: 'radial-gradient(circle at 35% 35%, #d6eefc, #8cc8ef)',
          boxShadow: 'inset -16px -16px 30px rgba(64, 124, 170, 0.22), 0 24px 48px rgba(84, 146, 192, 0.2)',
        }}
      />

      <div className="clay-dialog w-full max-w-sm p-8 space-y-6 relative z-10">
        <div className="flex flex-col items-center text-center space-y-3">
          <div className="clay-icon-bubble w-16 h-16 rounded-[22px] flex items-center justify-center bg-gradient-to-br from-[#f26946] to-[#dc4622] text-white">
            <Boxes className="w-9 h-9 stroke-[2.2px]" aria-hidden="true" />
          </div>
          <div>
            <div className="text-3xl font-black tracking-tight text-primary">Material Hub</div>
            <div className="text-sm font-bold text-muted-foreground mt-1">領料單管理系統・請登入帳號</div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="login-username" className="font-bold text-foreground">帳號</Label>
            <Input
              id="login-username"
              autoFocus
              autoComplete="username"
              autoCapitalize="none"
              placeholder="請輸入系統帳號"
              value={username}
              onChange={e => setUsername(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="login-password" className="font-bold text-foreground">密碼</Label>
            <Input
              id="login-password"
              type="password"
              autoComplete="current-password"
              placeholder="請輸入密碼"
              value={password}
              onChange={e => setPassword(e.target.value)}
            />
          </div>
          {error && (
            <div className="flex items-center gap-2 rounded-2xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-sm font-bold text-destructive">
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}
          <Button type="submit" size="lg" className="w-full mt-2" disabled={loading}>
            {loading ? '登入中...' : '登入系統'}
          </Button>
        </form>
      </div>
    </div>
  );
}
