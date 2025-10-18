import { RealTimeDemo } from '@/components/features/realtime/RealTimeDemo'
import { RealTimeCommunicationProvider } from '@/components/providers/RealTimeCommunicationProvider'

export default function TestRealTimePage() {
  return (
    <RealTimeCommunicationProvider>
      <div className="min-h-screen bg-gray-100">
        <RealTimeDemo />
      </div>
    </RealTimeCommunicationProvider>
  )
}