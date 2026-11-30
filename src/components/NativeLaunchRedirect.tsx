'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Capacitor } from '@capacitor/core';

// In the iOS app, "/" (the marketing page) is not a destination. Capacitor loads
// index.html ("/") on every launch, so send the app to the Play hub, which has the
// header and the Play / Learn / Read / Settings bar. Only an exact "/" redirects, so
// any other path is left alone. No-op on the website and the installed PWA.
export default function NativeLaunchRedirect() {
  const router = useRouter();
  useEffect(() => {
    if (Capacitor.isNativePlatform() && window.location.pathname === '/') {
      router.replace('/play');
    }
  }, [router]);
  return null;
}
