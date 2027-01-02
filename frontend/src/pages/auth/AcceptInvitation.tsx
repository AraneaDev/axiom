import { useMutation } from '@tanstack/react-query';
import { Check, LogIn, UserPlus } from 'lucide-react';
import { useNavigate, useParams } from 'react-router';

import { orgsApi } from '@/api/orgs.api';
import { PublicHeader } from '@/components/layout/PublicHeader';
import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { Card } from '@/components/ui/Card';
import { useAuthStore } from '@/stores/auth.store';

/** Where the link of an invitation leads: accept it, or get an account first. */
export default function AcceptInvitation() {
  const { token = '' } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const accept = useMutation({
    mutationFn: () => orgsApi.acceptInvitation(token),
    onSuccess: ({ org, team }) => navigate(team ? `/${org.slug}/${team.slug}` : `/${org.slug}`),
  });
  const query = `?invitation=${encodeURIComponent(token)}`;

  return (
    <div className="min-h-screen flex flex-col bg-surface-secondary">
      <PublicHeader />
      <main className="flex-1 flex items-center justify-center px-4">
        <Card className="w-full max-w-sm p-8 text-center">
          <h1 className="text-2xl font-bold mb-2">You are invited</h1>
          {isAuthenticated ? (
            <>
              <p className="text-sm text-text-secondary mb-6">Accept the invitation to join.</p>
              {accept.error && (
                <p role="alert" className="text-sm text-danger mb-4">
                  {accept.error.message}
                </p>
              )}
              <Button onClick={() => accept.mutate()} disabled={accept.isPending}>
                <Check className="h-4 w-4" /> Accept invitation
              </Button>
            </>
          ) : (
            <>
              <p className="text-sm text-text-secondary mb-6">
                Use the email address the invitation is for.
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                <ButtonLink to={`/register${query}`}>
                  <UserPlus className="h-4 w-4" /> Create account
                </ButtonLink>
                <ButtonLink to={`/login${query}`} variant="outline">
                  <LogIn className="h-4 w-4" /> Sign in
                </ButtonLink>
              </div>
            </>
          )}
        </Card>
      </main>
    </div>
  );
}
