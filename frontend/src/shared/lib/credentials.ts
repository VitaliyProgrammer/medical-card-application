// Chrome and Edge do not always notice a "successful login" in a single-page app, because the page
// never reloads. The Credential Management API asks them explicitly to offer "Save password?".
// Firefox and Safari lack PasswordCredential: there the browser relies on the form markup alone.
interface PasswordCredentialInit {
  id: string;
  password: string;
  name?: string;
}

type PasswordCredentialConstructor = new (init: PasswordCredentialInit) => Credential;

export function offerToSaveCredentials(email: string, password: string, name?: string): void {
  const PasswordCredential = (window as unknown as { PasswordCredential?: PasswordCredentialConstructor })
    .PasswordCredential;
  if (!PasswordCredential || !navigator.credentials) return;

  // Fire and forget: saving is the browser's prompt, the login itself must not wait for it.
  navigator.credentials.store(new PasswordCredential({ id: email, password, name })).catch(() => undefined);
}
