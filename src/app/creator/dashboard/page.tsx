'use client';

import { redirect } from 'next/navigation';
import { useEffect } from 'react';

// 重定向到 /creator 主頁面
const CreatorDashboardRedirect = () => {
  useEffect(() => {
    redirect('/creator');
  }, []);

  return null;
};

export default CreatorDashboardRedirect;