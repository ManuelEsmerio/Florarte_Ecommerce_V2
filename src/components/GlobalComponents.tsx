
'use client';

import { usePathname } from 'next/navigation';
import FloatingWhatsApp from './FloatingWhatsApp';
import { CookieConsentBanner } from './CookieConsentBanner';

const GlobalComponents = () => {
  const pathname = usePathname();

  const isAdminRoute = pathname.startsWith('/admin');

  // Do not render these components on legal or auth pages for a cleaner UI
  const isExcludedRoute = 
    pathname.startsWith('/login') ||
    pathname.startsWith('/register') ||
    pathname.startsWith('/forgot-password') ||
    pathname.startsWith('/reset-password') ||
    pathname.startsWith('/cancellation-policy') ||
    pathname.startsWith('/cookies-policy') ||
    pathname.startsWith('/customer-service') ||
    pathname.startsWith('/privacy-policy') ||
    pathname.startsWith('/shipping-policy') ||
    pathname.startsWith('/terms-and-conditions');


  if (isAdminRoute || isExcludedRoute) {
    return null;
  }

  return (
    <>
      <FloatingWhatsApp />
      <CookieConsentBanner />
    </>
  );
};

export default GlobalComponents;
