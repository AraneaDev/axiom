import { Shield, KeyRound, ShieldOff } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';

import { authApi } from '@/api/auth.api';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { Card } from '@/components/ui/Card';
import { FormModal } from '@/components/ui/FormModal';
import { Input } from '@/components/ui/Input';
import { SettingsPage } from '@/components/ui/SettingsPage';
import { useFormError } from '@/hooks/useFormError';
import { useAuthStore } from '@/stores/auth.store';

/**
 *
 */
export default function Security() {
  const { user, loadUser } = useAuthStore();
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState('');
  const [pending, setPending] = useState(false);
  const { error, setError, clearError } = useFormError();

  function close() {
    setOpen(false);
    setCode('');
    clearError();
  }

  async function turnOff() {
    clearError();
    setPending(true);
    try {
      await authApi.disable2FA(code.trim());
      await loadUser();
      close();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Invalid code');
    } finally {
      setPending(false);
    }
  }

  return (
    <SettingsPage
      title="Security"
      description="Manage authentication and access credentials"
      icon={Shield}
      helpTitle="Securing your account"
      helpItems={[
        {
          title: 'Two-factor authentication',
          description:
            '2FA adds an extra layer of protection by requiring a code from your authenticator app when signing in.',
        },
        {
          title: 'API Tokens',
          description:
            'Tokens provide programmatic access to the API and are scoped to your account.',
        },
      ]}
    >
      <div className="space-y-4">
        {/* 2FA status */}
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Shield className="h-5 w-5 text-primary" />
              <div>
                <p className="font-medium text-sm">Two-factor authentication</p>
                <p className="text-xs text-text-secondary">
                  Adds an extra layer of security to your account
                </p>
              </div>
            </div>
            <Badge variant={user?.twoFactorEnabled ? 'success' : 'warning'}>
              {user?.twoFactorEnabled ? 'Enabled' : 'Disabled'}
            </Badge>
          </div>
          {user?.twoFactorEnabled ? (
            <Button variant="secondary" size="sm" className="mt-3" onClick={() => setOpen(true)}>
              <ShieldOff className="h-4 w-4" /> Turn off 2FA
            </Button>
          ) : (
            <ButtonLink to="/setup-2fa" size="sm" className="mt-3">
              <Shield className="h-4 w-4" /> Enable 2FA
            </ButtonLink>
          )}
        </Card>

        <FormModal
          open={open}
          onClose={close}
          title="Turn off two-factor authentication"
          onSubmit={turnOff}
          isPending={pending}
          error={error}
          submitLabel="Turn off"
          submitIcon={<ShieldOff className="h-4 w-4" />}
          disabled={!code.trim()}
          size="sm"
        >
          <p className="text-sm text-text-secondary">
            Enter a new code from your authenticator app. To move to another app or phone, enable
            2FA again afterwards.
          </p>
          <Input
            label="6-digit code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            inputMode="numeric"
            autoComplete="one-time-code"
            autoFocus
          />
        </FormModal>

        {/* API Tokens link */}
        <Link
          to="/settings/tokens"
          className="bg-surface rounded-lg border border-border p-4 flex items-center gap-3 hover:border-primary/50 transition-all block"
        >
          <KeyRound className="h-5 w-5 text-text-secondary" />
          <div className="flex-1">
            <p className="font-medium text-sm">API Tokens</p>
            <p className="text-xs text-text-secondary">Manage tokens for API access</p>
          </div>
        </Link>
      </div>
    </SettingsPage>
  );
}
