'use client';

import dynamic from 'next/dynamic';
import { Header } from '@/components/layout';

// Dynamic import to avoid SSR issues with react-grid-layout
const DashboardGrid = dynamic(
  () => import('@/components/dashboard/DashboardGrid').then(mod => ({ default: mod.DashboardGrid })),
  {
    ssr: false,
    loading: () => (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
          <p className="text-gray-400">Loading dashboard...</p>
        </div>
      </div>
    )
  }
);

export default function Home() {
  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <DashboardGrid />
      </main>
    </div>
  );
}
