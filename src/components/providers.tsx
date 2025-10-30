'use client'

import { SessionProvider } from 'next-auth/react'
import { ToastProvider } from '@/components/common/Toast'
import { AccessibilityProvider, AccessibilityToolbar } from '@/components/common/AccessibilityProvider'
import { AlertProvider } from '@/components/common/AlertProvider'
import { RealTimeCommunicationProvider } from '@/components/providers/RealTimeCommunicationProvider'
import { PerformanceProvider } from '@/components/providers/PerformanceProvider'

interface ProvidersProps {
  children: React.ReactNode
}

export function Providers({ children }: ProvidersProps) {
  return (
    <SessionProvider>
      {/*  <PerformanceProvider> */}
      <AccessibilityProvider>
        <AlertProvider>
          <ToastProvider>
            <RealTimeCommunicationProvider>
              {children}
              <AccessibilityToolbar />
            </RealTimeCommunicationProvider>
          </ToastProvider>
        </AlertProvider>
      </AccessibilityProvider>
      {/*     </PerformanceProvider> */}
    </SessionProvider>
  )
}