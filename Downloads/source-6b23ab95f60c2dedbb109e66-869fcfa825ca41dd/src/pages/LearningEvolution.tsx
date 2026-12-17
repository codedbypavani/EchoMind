import { useState } from 'react'
import { GitCompareArrows, Brain, Database, Loader2 } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { compareResponses } from '../lib/api'
import type { ComparisonResponse } from '../lib/api'

export default function LearningEvolution() {
  const [prompt, setPrompt] = useState(
    'Suggest a content strategy for GlowTheory based on customer preferences.'
  )
  const [result, setResult] = useState<ComparisonResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleCompare() {
    if (!prompt.trim() || loading) return

    setLoading(true)
    setError('')
    setResult(null)

    try {
      const response = await compareResponses(prompt)
      setResult(response)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Comparison failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <p className="text-sm text-ink-2">
          Workspace / Learning Evolution
        </p>
        <h1 className="mt-2 text-2xl font-semibold">
          Learning Evolution
        </h1>
        <p className="mt-1 text-sm text-ink-2">
          Understand how retained brand knowledge influences AI recommendations.
        </p>
      </div>

      <div className="rounded-lg border border-line bg-surface p-6">
        <div className="mb-4 flex items-center gap-2">
          <GitCompareArrows className="size-5 text-accent" />
          <h2 className="font-semibold">Response comparison</h2>
        </div>

        <p className="mb-4 text-sm text-ink-2">
          Submit the same question to the AI with and without brand memory.
        </p>

        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          className="min-h-28 w-full rounded-md border border-line bg-bg p-4 text-sm"
          placeholder="Enter a business question..."
          maxLength={5000}
        />

        <button
          onClick={handleCompare}
          disabled={loading || !prompt.trim()}
          className="mt-4 inline-flex items-center gap-2 rounded-md bg-accent px-5 py-2.5 text-sm font-medium text-white hover:bg-accent-hover disabled:opacity-50"
        >
          {loading ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <GitCompareArrows className="size-4" />
          )}
          {loading ? 'Comparing responses...' : 'Run comparison'}
        </button>

        {error && (
          <p className="mt-3 text-sm text-error">{error}</p>
        )}
      </div>

      {result && (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-lg border bg-surface p-5">
              <p className="text-sm text-ink-2">Responses generated</p>
              <p className="mt-2 text-3xl font-semibold">2</p>
            </div>

            <div className="rounded-lg border bg-surface p-5">
              <p className="text-sm text-ink-2">Baseline memories</p>
              <p className="mt-2 text-3xl font-semibold">
                {result.without_memory.memories?.length ?? 0}
              </p>
            </div>

            <div className="rounded-lg border bg-surface p-5">
              <p className="text-sm text-ink-2">Retrieved brand memories</p>
              <p className="mt-2 text-3xl font-semibold text-accent">
                {result.with_memory.memories?.length ?? 0}
              </p>
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            {[
              {
                title: 'Without memory',
                description: 'Baseline language model response',
                response: result.without_memory,
                Icon: Brain,
              },
              {
                title: 'With Hindsight memory',
                description: 'Brand-contextualized AI response',
                response: result.with_memory,
                Icon: Database,
              },
            ].map(({ title, description, response, Icon }) => (
              <section
                key={title}
                className="min-w-0 rounded-lg border border-line bg-surface"
              >
                <div className="border-b border-line p-5">
                  <div className="flex items-center gap-2">
                    <Icon className="size-5 text-accent" />
                    <h2 className="font-semibold">{title}</h2>
                  </div>
                  <p className="mt-1 text-xs text-ink-2">{description}</p>
                </div>

                <div className="comparison-markdown max-h-[650px] overflow-auto p-5 text-sm leading-relaxed">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {response.answer}
                  </ReactMarkdown>
                </div>
              </section>
            ))}
          </div>

          <section className="rounded-lg border border-line bg-surface p-6">
            <h2 className="font-semibold">Memory evidence</h2>
            <p className="mb-4 mt-1 text-sm text-ink-2">
              Historical knowledge retrieved for this comparison.
            </p>

            {result.with_memory.memories?.length ? (
              <div className="space-y-3">
                {result.with_memory.memories.map((memory, index) => (
                  <div
                    key={index}
                    className="rounded-md border border-line bg-bg p-4"
                  >
                    <p className="mb-2 text-xs font-medium text-accent">
                      Memory {index + 1}
                    </p>
                    <p className="text-sm">{memory}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-ink-2">
                No relevant memories were retrieved.
              </p>
            )}
          </section>
        </>
      )}
    </div>
  )
}