import { signOut } from 'aws-amplify/auth';
import { useAuthenticator } from '@aws-amplify/ui-react';
import { Button } from '@/components/ui/button';

export function Dashboard() {
  const { user } = useAuthenticator((context) => [context.user]);

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  return (
    <div className="min-h-screen p-6">
      <header className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-light text-slate-800">
            Welcome back, {user?.signInDetails?.loginId?.split('@')[0]}
          </h1>
          <p className="text-slate-600">
            Let's help you stay connected with the people who matter
          </p>
        </div>
        <Button
          onClick={handleSignOut}
          variant="outline"
          className="text-slate-600 hover:text-slate-800"
        >
          Sign out
        </Button>
      </header>

      <div className="max-w-4xl">
        <div className="rounded-lg border border-slate-200 bg-white p-8 text-center">
          <h2 className="mb-4 text-xl font-medium text-slate-800">
            Your relationship dashboard is coming soon
          </h2>
          <p className="text-slate-600">
            We're building something thoughtful to help you maintain meaningful
            connections. Stay tuned!
          </p>
        </div>
      </div>
    </div>
  );
}
