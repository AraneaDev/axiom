/**
 * The page after signing in: the invitation that sent you to the sign-in page, or the dashboard.
 * @param search - The query string of the sign-in page
 */
export function afterSignIn(search: string): string {
  const invitation = new URLSearchParams(search).get('invitation');
  return invitation ? `/invitations/${encodeURIComponent(invitation)}/accept` : '/dashboard';
}
