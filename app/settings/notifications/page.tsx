'use client';

import { useState } from 'react';
import { Bell, BellRing, CheckCircle2, Clock3, Eye, Mail, Monitor, Smartphone, TestTube2 } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { BrandMark } from '@/components/BrandLogo';
import { PageHeader, SecondaryButton, StatusChip } from '@/components/ui';

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) {
  return <button role="switch" aria-checked={checked} aria-label={label} className={`toggle ${checked ? 'on' : ''}`} onClick={onChange}><span /></button>;
}

export default function NotificationSettingsPage() {
  const [push, setPush] = useState(true);
  const [email, setEmail] = useState(true);
  const [desktop, setDesktop] = useState(false);
  const [daily, setDaily] = useState(true);
  const [privacy, setPrivacy] = useState<'Private' | 'Balanced' | 'Detailed'>('Balanced');
  const [tested, setTested] = useState(false);

  return (
    <AppShell>
      <div className="page-stack settings-page">
        <PageHeader title="Notifications" description="Choose how Ante Delta reaches you and how much financial detail appears outside the app.">
          <SecondaryButton onClick={() => setTested(true)}><TestTube2 size={17} /> Send test alert</SecondaryButton>
        </PageHeader>

        {tested && <div className="toast-simulation card"><CheckCircle2 size={18} /><div><strong>Test notification simulated</strong><span>A production version would send this to your registered device.</span></div><button onClick={() => setTested(false)}>Dismiss</button></div>}

        <section className="settings-grid">
          <div className="settings-main">
            <div className="card settings-section">
              <div className="settings-section-heading"><BellRing size={21} /><div><span className="eyebrow">Delivery channels</span><h2>Where alerts appear</h2></div></div>
              <div className="setting-row"><span className="setting-icon"><Smartphone size={19} /></span><div><strong>Smartphone push</strong><small>Primary channel for payments and cash risks</small></div><StatusChip risk="protected" label="Ready" small /><Toggle checked={push} onChange={() => setPush(!push)} label="Smartphone push" /></div>
              <div className="setting-row"><span className="setting-icon"><Mail size={19} /></span><div><strong>Email fallback</strong><small>Used for escalations and failed push delivery</small></div><StatusChip risk="protected" label="Verified" small /><Toggle checked={email} onChange={() => setEmail(!email)} label="Email fallback" /></div>
              <div className="setting-row"><span className="setting-icon"><Monitor size={19} /></span><div><strong>Desktop browser</strong><small>Optional notifications while Ante Delta is open</small></div><StatusChip risk="flexible" label="Optional" small /><Toggle checked={desktop} onChange={() => setDesktop(!desktop)} label="Desktop browser notifications" /></div>
            </div>

            <div className="card settings-section">
              <div className="settings-section-heading"><Clock3 size={21} /><div><span className="eyebrow">Payment reminders</span><h2>Credit cards and loans</h2></div></div>
              <div className="reminder-schedule">
                {[14, 7, 2].map((day) => <div className="reminder-day" key={day}><strong>{day}</strong><span>days before</span><CheckCircle2 size={17} /></div>)}
                <div className="reminder-day"><strong>Due</strong><span>on due date</span><CheckCircle2 size={17} /></div>
              </div>
              <div className="setting-row simple"><div><strong>Overdue escalation</strong><small>Repeat after 1 and 3 days if unresolved</small></div><Toggle checked={true} onChange={() => {}} label="Overdue escalation" /></div>
              <div className="setting-row simple"><div><strong>Daily summary when action is needed</strong><small>8:00 AM America/Chicago</small></div><Toggle checked={daily} onChange={() => setDaily(!daily)} label="Daily summary" /></div>
            </div>

            <div className="card settings-section">
              <div className="settings-section-heading"><Bell size={21} /><div><span className="eyebrow">Risk rules</span><h2>What should trigger an alert</h2></div></div>
              <div className="threshold-grid">
                <label><span>Utilization target</span><div className="suffix-input"><input value="9" readOnly /><span>%</span></div><small>Credit cards only</small></label>
                <label><span>High utilization</span><div className="suffix-input"><input value="30" readOnly /><span>%</span></div><small>Escalated warning</small></label>
                <label><span>Protected checking reserve</span><div className="prefix-input"><span>$</span><input value="500" readOnly /></div><small>Warn before crossing</small></label>
                <label><span>Subscription reminder</span><div className="suffix-input"><input value="7" readOnly /><span>days</span></div><small>Default timing</small></label>
              </div>
            </div>
          </div>

          <aside className="settings-side">
            <div className="card privacy-card">
              <div className="settings-section-heading"><Eye size={21} /><div><span className="eyebrow">Lock-screen privacy</span><h2>{privacy}</h2></div></div>
              <div className="privacy-options">
                {(['Private', 'Balanced', 'Detailed'] as const).map((item) => <button className={privacy === item ? 'selected' : ''} key={item} onClick={() => setPrivacy(item)}><span className="choice-radio">{privacy === item && <span />}</span><div><strong>{item}</strong><small>{item === 'Private' ? 'Hide event type and amount' : item === 'Balanced' ? 'Show event type, hide amount' : 'Show institution and amount'}</small></div></button>)}
              </div>
              <div className="notification-preview">
                <span className="notification-brand-mark"><BrandMark size={25} /></span>
                <div><strong>Ante Delta</strong><span>{privacy === 'Private' ? 'Financial action required. Open the app to review.' : privacy === 'Balanced' ? 'Credit-card payment due in 2 days. Open the app to review.' : 'Amex payment of $639.42 is due in 2 days.'}</span></div>
                <small>now</small>
              </div>
            </div>

            <div className="card quiet-hours-card">
              <div className="settings-section-heading"><BellRing size={21} /><div><span className="eyebrow">Delivery principle</span><h2>Important, not noisy</h2></div></div>
              <p>Ante Delta sends reminders only when a deadline, threshold crossing, or modeled cash risk requires attention. Repeated refreshes do not create duplicate alerts.</p>
              <StatusChip risk="protected" label="Deduplication active" />
            </div>
          </aside>
        </section>
      </div>
    </AppShell>
  );
}
