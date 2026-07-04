'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Mail } from 'lucide-react';
import { LogoMark } from '@/components/brand/Logo';

export default function AuthPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSignIn(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      // Created lazily so prerendering never needs Supabase env vars.
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
      });
      if (error) {
        setError(error.message);
      } else {
        setSent(true);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send the magic link.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="w-full max-w-sm space-y-8 animate-fade-in">
        <div className="text-center space-y-3">
          <LogoMark className="h-10 w-10 text-forest mx-auto" />
          <h1 className="font-serif text-3xl text-forest-deep">Welcome to GardZen</h1>
          <p className="text-ink/55 text-sm">Your mindful garden companion.</p>
          <p className="text-xs text-ink/40 italic font-serif">
            In memory of Beatrice McCarthy
          </p>
        </div>

        {sent ? (
          <div className="glass-tint rounded-2xl shadow-ambient p-7 text-center space-y-3">
            <span className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-zen-100 text-forest">
              <Mail className="h-6 w-6" aria-hidden="true" />
            </span>
            <p className="font-serif text-lg text-forest">Check your email</p>
            <p className="text-sm text-ink/60">
              We sent a magic link to <strong>{email}</strong>. Click it to sign in.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSignIn} className="glass rounded-2xl shadow-ambient p-7 space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="email" className="text-sm font-semibold text-ink/75">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@example.com"
                className="w-full rounded-full glass px-5 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-zen-500 focus:border-zen-300 placeholder:text-ink/35"
              />
            </div>
            {error && (
              <p role="alert" className="text-sm text-red-700">{error}</p>
            )}
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Sending…' : 'Send magic link'}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
