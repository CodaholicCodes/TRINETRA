'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function CasesIndexPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace('/dashboard');
  }, [router]);

  return (
    <div className="min-h-screen bg-[#0B1120] flex items-center justify-center text-[#94A3B8] font-mono text-xs">
      Redirecting to Investigation Command Center...
    </div>
  );
}
