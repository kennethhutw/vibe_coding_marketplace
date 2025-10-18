import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Launchpad - Vibe Coding Platform',
  description: '發現和投資下一代編程工具和應用程式。支持創新項目，獲得早期投資機會。',
  keywords: ['launchpad', 'investment', 'coding', 'startup', 'funding', 'blockchain'],
};

export default function LaunchpadLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}