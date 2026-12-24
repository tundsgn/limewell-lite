import { useState } from 'react';
import { Check, Monitor, Moon, Sun } from 'lucide-react';
import { ACCENTS, useApp } from '../app-context';
import { useToast } from '../components/overlays';
import { Avatar, Button, Card, CardHeader, Field, PageHead, Switch, Tabs } from '../components/ui';
import { useStore } from '../store';

export function Settings() {
  const { themePref, setThemePref, accent, setAccent } = useApp();
  const { profile, updateProfile } = useStore();
  const toast = useToast();
  const [section, setSection] = useState('profile');
  const [notif, setNotif] = useState({ large: true, weekly: true, budget: true, product: false });
  const [secure, setSecure] = useState({ twoFactor: true, biometrics: false });

  return (
    <>
      <PageHead title="Settings" sub="Profile, appearance, notifications and security" />
      <div className="sticky-bar sticky-bar--page">
      <Tabs
        label="Settings sections"
        value={section}
        onChange={(v) => {
          setSection(v);
          document.getElementById(`set-${v}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }}
        options={[
          { value: 'profile', label: 'Profile' },
          { value: 'appearance', label: 'Appearance' },
          { value: 'notifications', label: 'Notifications' },
          { value: 'security', label: 'Security' },
          { value: 'billing', label: 'Plan & billing' },
        ]}
      />
      </div>

      <div className="grid grid-2">
        <Card index={1} labelledBy="set-profile">
          <CardHeader id="set-profile" title="Profile" sub="How you appear across Limewell" />
          <div className="row" style={{ gap: 16 }}>
            <Avatar name={`${profile.firstName} ${profile.lastName}`} color="var(--sand)" size={64} />
            <div className="stack" style={{ gap: 4 }}>
              <p style={{ fontWeight: 600 }}>
                {profile.firstName} {profile.lastName}
              </p>
              <p className="label">Initials avatar · photos are optional</p>
            </div>
          </div>
          <form
            className="stack-16"
            onSubmit={(e) => {
              e.preventDefault();
              const f = e.currentTarget.elements;
              const get = (n: string) => (f.namedItem(n) as HTMLInputElement).value.trim();
              const next = { firstName: get('firstName'), lastName: get('lastName'), email: get('email'), currency: get('currency') };
              if (!next.firstName) {
                (f.namedItem('firstName') as HTMLInputElement).focus();
                return;
              }
              const changed = (Object.keys(next) as (keyof typeof next)[]).some((k) => next[k] !== profile[k]);
              if (!changed) {
                toast({ title: 'Nothing to save', description: 'Edit a field first.' });
                return;
              }
              updateProfile(next);
              toast({ title: 'Profile saved', description: `Signed in as ${next.firstName} ${next.lastName}` });
            }}
          >
            <div className="grid grid-2" style={{ gap: 12 }}>
              <Field label="First name">{(id) => <input id={id} name="firstName" className="input" defaultValue={profile.firstName} autoComplete="given-name" required maxLength={40} />}</Field>
              <Field label="Last name">{(id) => <input id={id} name="lastName" className="input" defaultValue={profile.lastName} autoComplete="family-name" maxLength={40} />}</Field>
            </div>
            <Field label="Email" hint="Used for sign-in and monthly reports">
              {(id) => <input id={id} name="email" className="input" type="email" defaultValue={profile.email} autoComplete="email" required />}
            </Field>
            <Field label="Currency">
              {(id) => (
                <select id={id} name="currency" className="select" defaultValue={profile.currency}>
                  <option value="USD">USD — US Dollar</option>
                  <option value="EUR">EUR — Euro</option>
                  <option value="GBP">GBP — British Pound</option>
                  <option value="VND">VND — Vietnamese Dong</option>
                </select>
              )}
            </Field>
            <div className="row" style={{ justifyContent: 'flex-end' }}>
              <Button type="reset" size={36} variant="ghost">
                Cancel
              </Button>
              <Button type="submit" size={36} variant="primary">
                Save changes
              </Button>
            </div>
          </form>
        </Card>

        <div className="stack-16">
          <Card index={2} labelledBy="set-appearance">
            <CardHeader id="set-appearance" title="Appearance" sub="Saved on this device" />
            <div className="stack">
              <p className="field__label" id="theme-label">
                Theme
              </p>
              <div className="row row--wrap" role="radiogroup" aria-labelledby="theme-label">
                {(
                  [
                    { id: 'light', label: 'Light', icon: <Sun /> },
                    { id: 'dark', label: 'Dark', icon: <Moon /> },
                    { id: 'system', label: 'System', icon: <Monitor /> },
                  ] as const
                ).map((t) => (
                  <Button
                    key={t.id}
                    role="radio"
                    aria-checked={t.id === themePref}
                    size={36}
                    variant={t.id === themePref ? 'primary' : 'secondary'}
                    onClick={() => setThemePref(t.id)}
                  >
                    {t.icon}
                    {t.label}
                  </Button>
                ))}
              </div>
            </div>
            <div className="stack">
              <p className="field__label" id="accent-label">
                Accent colour
              </p>
              <div className="row row--wrap" role="radiogroup" aria-labelledby="accent-label" style={{ gap: 12 }}>
                {ACCENTS.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    role="radio"
                    aria-checked={accent === a.id}
                    aria-label={a.name}
                    title={a.name}
                    className="swatch"
                    style={{ background: a.color }}
                    onClick={() => setAccent(a.id)}
                  >
                    {accent === a.id && <Check aria-hidden="true" />}
                  </button>
                ))}
              </div>
            </div>
          </Card>

          <Card index={3} labelledBy="set-notifications">
            <CardHeader id="set-notifications" title="Notifications" />
            <div>
              <Switch label="Large transactions" description="Anything over $500" checked={notif.large} onChange={(v) => setNotif((n) => ({ ...n, large: v }))} />
              <Switch label="Weekly summary" description="Every Monday at 8:00" checked={notif.weekly} onChange={(v) => setNotif((n) => ({ ...n, weekly: v }))} />
              <Switch label="Budget alerts" description="At 85% and 100% of a budget" checked={notif.budget} onChange={(v) => setNotif((n) => ({ ...n, budget: v }))} />
              <Switch label="Product news" checked={notif.product} onChange={(v) => setNotif((n) => ({ ...n, product: v }))} />
            </div>
          </Card>
        </div>

        <Card index={4} labelledBy="set-security">
          <CardHeader id="set-security" title="Security" />
          <Switch label="Two-factor authentication" description="Authenticator app" checked={secure.twoFactor} onChange={(v) => setSecure((s) => ({ ...s, twoFactor: v }))} />
          <Switch label="Biometric unlock" description="Face or fingerprint on mobile" checked={secure.biometrics} onChange={(v) => setSecure((s) => ({ ...s, biometrics: v }))} />
          <div className="row row--wrap">
            <Button size={36} onClick={() => toast({ title: 'Password reset email sent' })}>
              Change password
            </Button>
            <Button size={36} variant="ghost" onClick={() => toast({ title: 'Signed out of 2 other devices' })}>
              Sign out other devices
            </Button>
          </div>
        </Card>

        <Card index={5} labelledBy="set-billing">
          <CardHeader id="set-billing" title="Plan & billing" sub={`You are on the ${profile.plan} plan`} />
          <div className="row row--between" style={{ padding: 16, borderRadius: 'var(--r-inner)', background: 'var(--accent-soft)' }}>
            <div>
              <p style={{ fontWeight: 600 }}>Limewell Plus</p>
              <p className="label">Forecasts, shared budgets, unlimited goals</p>
            </div>
            <p className="amount amount--sm">$6/mo</p>
          </div>
          <div className="row">
            {profile.plan === 'Plus trial' ? (
              <Button
                variant="secondary"
                size={36}
                onClick={() => {
                  updateProfile({ plan: 'Personal' });
                  toast({ title: 'Trial cancelled', description: 'You are back on the Personal plan' });
                }}
              >
                Cancel trial
              </Button>
            ) : (
              <Button
                variant="primary"
                size={36}
                onClick={() => {
                  updateProfile({ plan: 'Plus trial' });
                  toast({ title: 'Plus trial started', description: '14 days free · cancel anytime here' });
                }}
              >
                Start free trial
              </Button>
            )}
          </div>
        </Card>
      </div>
    </>
  );
}
