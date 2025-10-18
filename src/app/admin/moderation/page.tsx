import { ContentModerationPanel } from '@/components/features/admin/ContentModerationPanel'

export default function ModerationPage() {
  return <ContentModerationPanel />
}

export const metadata = {
  title: '內容審核 - 管理員面板',
  description: '管理待審核的內容和用戶舉報'
}