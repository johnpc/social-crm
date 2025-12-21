import { useState } from 'react';
import { signUp, signIn, confirmSignUp } from 'aws-amplify/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function LandingPage() {
  const [mode, setMode] = useState<'landing' | 'signin' | 'signup' | 'confirm'>(
    'landing'
  );
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmationCode, setConfirmationCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await signUp({
        username: email,
        password,
        options: {
          userAttributes: { email },
        },
      });
      setMode('confirm');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign up failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await signIn({ username: email, password });
      // Force a small delay to ensure auth state updates
      setTimeout(() => {
        window.location.reload();
      }, 100);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await confirmSignUp({
        username: email,
        confirmationCode,
      });
      await signIn({ username: email, password });
      // Force a small delay to ensure auth state updates
      setTimeout(() => {
        window.location.reload();
      }, 100);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Confirmation failed');
    } finally {
      setLoading(false);
    }
  };

  if (mode === 'landing') {
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="flex min-h-screen items-center justify-center p-4">
          <div className="max-w-3xl text-center space-y-8">
            <div className="space-y-6">
              <h1 className="text-4xl font-bold text-blue-600 mb-2">jpc.crm</h1>
              <p className="text-lg md:text-xl text-slate-600 leading-relaxed max-w-2xl mx-auto">
                A personal relationship manager that helps you stay connected
                with friends and family. Get gentle reminders when it's time to
                reach out, and craft thoughtful messages that feel authentically
                you.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
              <Button
                onClick={() => setMode('signup')}
                size="lg"
                className="px-8 py-6 text-lg font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105"
              >
                Get started
              </Button>
              <p className="text-slate-500">
                Already have an account?{' '}
                <button
                  onClick={() => setMode('signin')}
                  className="text-blue-600 hover:text-blue-700 font-medium underline underline-offset-4 hover:underline-offset-2 transition-all"
                >
                  Sign in
                </button>
              </p>
            </div>

            <div className="pt-12 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
              <div className="space-y-3 p-6 bg-white rounded-xl border border-slate-200 shadow-lg">
                <div className="text-4xl mx-auto w-fit">👥</div>
                <h3 className="font-semibold text-slate-900">
                  Remember connections
                </h3>
                <p className="text-sm text-slate-600">
                  Keep track of the people who matter most to you
                </p>
              </div>
              <div className="space-y-3 p-6 bg-white rounded-xl border border-slate-200 shadow-lg">
                <div className="text-4xl mx-auto w-fit">⏰</div>
                <h3 className="font-semibold text-slate-900">
                  Smart reminders
                </h3>
                <p className="text-sm text-slate-600">
                  Get gentle nudges when it's time to reach out
                </p>
              </div>
              <div className="space-y-3 p-6 bg-white rounded-xl border border-slate-200 shadow-lg">
                <div className="text-4xl mx-auto w-fit">💬</div>
                <h3 className="font-semibold text-slate-900">
                  Thoughtful messages
                </h3>
                <p className="text-sm text-slate-600">
                  Send authentic messages that strengthen relationships
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'confirm') {
    return (
      <div className="flex min-h-screen items-center justify-center p-4 bg-background">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-center">Check your email</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-4 text-sm text-muted-foreground text-center">
              We sent a confirmation code to {email}
            </p>
            <form onSubmit={handleConfirmSignUp} className="space-y-4">
              <Input
                type="text"
                placeholder="Confirmation code"
                value={confirmationCode}
                onChange={(e) => setConfirmationCode(e.target.value)}
                required
              />
              {error && <p className="text-sm text-destructive">{error}</p>}
              <Button type="submit" disabled={loading} className="w-full">
                {loading ? 'Confirming...' : 'Confirm'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4 bg-background">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-center">
            {mode === 'signin' ? 'Welcome back' : 'Create your account'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={mode === 'signin' ? handleSignIn : handleSignUp}
            className="space-y-4"
          >
            <Input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button type="submit" disabled={loading} className="w-full">
              {loading
                ? mode === 'signin'
                  ? 'Signing in...'
                  : 'Creating account...'
                : mode === 'signin'
                  ? 'Sign in'
                  : 'Create account'}
            </Button>
          </form>
          <p className="mt-4 text-center text-sm text-muted-foreground">
            {mode === 'signin'
              ? "Don't have an account? "
              : 'Have an account? '}
            <button
              onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')}
              className="text-primary hover:underline"
            >
              {mode === 'signin' ? 'Sign up' : 'Sign in'}
            </button>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
