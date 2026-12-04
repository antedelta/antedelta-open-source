'use client';

import { AppShell } from '@/components/AppShell';
import { DataContent } from '@/components/DataWorkspace';

export default function ActivityPage() {
  return <AppShell><DataContent initialTab="activity" /></AppShell>;
}
