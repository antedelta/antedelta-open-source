'use client';

import { Download, KeyRound, LockKeyhole, MonitorSmartphone, Trash2 } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { PageHeader, StatusChip } from '@/components/ui';

export default function SecurityPage() {
  return <AppShell><div className="page-stack security-page"><PageHeader title="Security & privacy" description="Prototype controls for access, trusted devices, data export, and deletion." />
    <section className="security-grid"><div className="card security-card"><KeyRound size={20}/><div><span className="eyebrow">Authentication</span><h2>Multifactor authentication</h2><p>Authenticator-app verification will be required for the private production version.</p></div><StatusChip risk="protected" label="Planned" /></div><div className="card security-card"><MonitorSmartphone size={20}/><div><span className="eyebrow">Devices</span><h2>Trusted sessions</h2><p>iPhone Safari · Chicago · Current session</p></div><button className="button button-secondary">Review</button></div><div className="card security-card"><Download size={20}/><div><span className="eyebrow">Portability</span><h2>Export all data</h2><p>Download accounts, obligations, planned expenses, and model assumptions.</p></div><button className="button button-secondary">Prepare export</button></div><div className="card security-card danger-card"><Trash2 size={20}/><div><span className="eyebrow">Deletion</span><h2>Delete prototype data</h2><p>Remove browser-stored planned expenses and model preferences.</p></div><button className="button button-destructive">Delete data</button></div></section>
    <div className="card security-principle"><LockKeyhole size={20}/><p><strong>Read-only by design.</strong> Ante Delta 1.0 does not initiate payments, transfers, credit applications, or trades.</p></div>
  </div></AppShell>;
}
