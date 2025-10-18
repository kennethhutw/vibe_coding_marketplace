import { ToastProvider } from '@/components/common/Toast'
import { ToastExamples } from '@/components/examples/ToastExamples'

export default function TestToastPage() {
  return (
    <ToastProvider>
      <div className="min-h-screen bg-gray-100">
        <div className="container mx-auto py-8">
          <ToastExamples />
        </div>
      </div>
    </ToastProvider>
  )
}