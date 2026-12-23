import { useEffect } from 'react';

const APP_NAME = 'SaaS Platform';

export const usePageTitle = (...parts: (string | undefined)[]) => {
  const title = [...parts.filter(Boolean), APP_NAME].join(' · ');

  useEffect(() => {
    document.title = title;
  }, [title]);
};
