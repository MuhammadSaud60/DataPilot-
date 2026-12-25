import type { Metadata } from 'next'
import { ChatPanel } from '@/components/assistant/chat-panel'

export const metadata: Metadata = { title: 'AI Assistant' }

export default async function AssistantPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  const { q } = await searchParams

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-4">
      <ChatPanel initialQuestion={q?.slice(0, 500) ?? ''} />
    </div>
  )
}
