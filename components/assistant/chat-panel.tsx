'use client'

import { useEffect, useRef, useState } from 'react'
import { useChat } from '@ai-sdk/react'
import { ArrowUp, Database, RotateCcw, Sparkles, Square } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useDatasets } from '@/components/dataset-provider'
import { describeDataset } from '@/lib/dataset'
import { cn } from '@/lib/utils'

const suggestions = [
  'Which region had the highest revenue?',
  'Summarize the key trends in this data',
  'Which month performed worst, and why might that be?',
  'What should we focus on next quarter?',
]

export function ChatPanel({ initialQuestion = '' }: { initialQuestion?: string }) {
  const { activeDataset } = useDatasets()
  const [input, setInput] = useState(initialQuestion)
  const { messages, sendMessage, status, stop, error, setMessages } = useChat()
  const scrollRef = useRef<HTMLDivElement>(null)
  const isBusy = status === 'submitted' || status === 'streaming'

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages])

  function ask(text: string) {
    const question = text.trim()
    if (!question || isBusy) return
    sendMessage({ text: question }, { body: { datasetContext: describeDataset(activeDataset) } })
    setInput('')
  }

  return (
    <section className="flex h-[calc(100dvh-12rem)] min-h-[28rem] flex-col overflow-hidden rounded-xl border bg-card">
      <div className="flex items-center justify-between gap-3 border-b px-4 py-3">
        <p className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground">
          <Database className="size-4 shrink-0 text-primary" aria-hidden="true" />
          <span className="truncate">
            Analyzing <span className="font-medium text-card-foreground">{activeDataset.name}</span>
          </span>
        </p>
        {messages.length > 0 && (
          <Button variant="ghost" size="sm" onClick={() => setMessages([])} disabled={isBusy}>
            <RotateCcw aria-hidden="true" />
            New chat
          </Button>
        )}
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-6" aria-live="polite">
        {messages.length === 0 ? (
          <div className="mx-auto flex max-w-xl flex-col items-center gap-6 py-6 text-center">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
              <Sparkles className="size-6" aria-hidden="true" />
            </span>
            <div className="flex flex-col gap-1">
              <h3 className="text-lg font-semibold text-balance text-card-foreground">
                What would you like to know?
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Ask questions in plain English. DataPilot reads your active dataset and answers with numbers.
              </p>
            </div>
            <div className="grid w-full grid-cols-1 gap-2 sm:grid-cols-2">
              {suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => ask(s)}
                  className="rounded-lg border p-3 text-left text-sm text-card-foreground transition-colors hover:border-primary/50 hover:bg-accent"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <ul className="mx-auto flex max-w-3xl flex-col gap-6">
            {messages.map((message) => (
              <li
                key={message.id}
                className={cn('flex gap-3', message.role === 'user' && 'justify-end')}
              >
                {message.role === 'assistant' && (
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                    <Sparkles className="size-4" aria-hidden="true" />
                    <span className="sr-only">DataPilot</span>
                  </span>
                )}
                <div
                  className={cn(
                    'max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap',
                    message.role === 'user'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-card-foreground',
                  )}
                >
                  {message.parts.map((part, index) =>
                    part.type === 'text' ? <span key={index}>{part.text}</span> : null,
                  )}
                </div>
              </li>
            ))}
            {status === 'submitted' && (
              <li className="flex items-center gap-3 text-sm text-muted-foreground">
                <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <Sparkles className="size-4 animate-pulse" aria-hidden="true" />
                </span>
                Analyzing your data...
              </li>
            )}
            {error && (
              <li className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
                Something went wrong. Please try again.
              </li>
            )}
          </ul>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          ask(input)
        }}
        className="border-t p-3"
      >
        <div className="mx-auto flex max-w-3xl items-end gap-2 rounded-xl border bg-background p-2 focus-within:ring-3 focus-within:ring-ring/30">
          <label htmlFor="chat-input" className="sr-only">
            Ask a question about your data
          </label>
          <textarea
            id="chat-input"
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                if (e.nativeEvent.isComposing || e.keyCode === 229) return
                e.preventDefault()
                ask(input)
              }
            }}
            placeholder="Ask about revenue, trends, regions..."
            className="max-h-40 min-h-9 flex-1 resize-none bg-transparent px-2 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground"
          />
          {isBusy ? (
            <Button type="button" size="icon-lg" variant="outline" onClick={() => stop()} aria-label="Stop generating">
              <Square />
            </Button>
          ) : (
            <Button type="submit" size="icon-lg" disabled={!input.trim()} aria-label="Send message">
              <ArrowUp />
            </Button>
          )}
        </div>
      </form>
    </section>
  )
}
