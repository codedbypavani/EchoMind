
import { useState } from 'react'
import {
  Database,
  Search,
  Plus,
  Brain,
  Clock,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from 'lucide-react'

import {
  retainMemory,
  searchMemories,
} from '../lib/api'

interface MemoryOperation {
  id: string
  type: 'Retain' | 'Recall'
  description: string
  time: string
  status: 'Success' | 'Failed'
}

export default function MemoryExplorer() {
  const [content, setContent] = useState('')
  const [category, setCategory] = useState('Brand knowledge')
  const [query, setQuery] = useState('')
  const [memories, setMemories] = useState<string[]>([])
  const [operations, setOperations] = useState<MemoryOperation[]>([])
  const [saving, setSaving] = useState(false)
  const [searching, setSearching] = useState(false)
  const [searched, setSearched] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  function logOperation(
    type: 'Retain' | 'Recall',
    description: string,
    status: 'Success' | 'Failed'
  ) {
    setOperations(previous => [
      {
        id: crypto.randomUUID(),
        type,
        description,
        time: new Date().toLocaleTimeString(),
        status,
      },
      ...previous,
    ])
  }

  async function handleRetain() {
    if (!content.trim() || saving) return

    const memoryContent = `${category}: ${content.trim()}`

    setSaving(true)
    setError('')
    setNotice('')

    try {
      await retainMemory(memoryContent)

      logOperation('Retain', memoryContent, 'Success')

      setNotice(
        'Memory submitted successfully. Indexing may take a moment.'
      )

      setContent('')
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to store memory.'
      )

      logOperation('Retain', memoryContent, 'Failed')
    } finally {
      setSaving(false)
    }
  }

  async function handleSearch(searchQuery = query) {
    if (!searchQuery.trim() || searching) return

    setSearching(true)
    setSearched(true)
    setError('')
    setMemories([])
    setQuery(searchQuery)

    try {
      const result = await searchMemories(searchQuery)

      setMemories(result.memories)

      logOperation('Recall', searchQuery, 'Success')
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Memory search failed.'
      )

      logOperation('Recall', searchQuery, 'Failed')
    } finally {
      setSearching(false)
    }
  }

  return (
    <div className="mx-auto max-w-[1500px] space-y-6 p-6">

      {/* Page heading */}

      <div>
        <p className="mb-2 text-sm text-ink-2">
          Workspace / Memory Explorer
        </p>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-ink">
              Memory Explorer
            </h1>

            <p className="mt-1 text-sm text-ink-2">
              Manage persistent brand knowledge and retrieve
              relevant historical insights.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-md border bg-surface px-4 py-2 text-sm">
            <Database size={16} />
            Hindsight Memory
          </div>
        </div>
      </div>

      {/* Status messages */}

      {notice && (
        <div className="flex items-center gap-3 rounded-lg border bg-success-soft p-4 text-success">
          <CheckCircle2 size={18} />
          {notice}
        </div>
      )}

      {error && (
        <div className="flex items-center gap-3 rounded-lg border bg-error-soft p-4 text-error">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* Statistics */}

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          {
            label: 'Retrieved memories',
            value: memories.length,
            icon: Brain,
          },
          {
            label: 'Successful retain operations',
            value: operations.filter(
              op => op.type === 'Retain' && op.status === 'Success'
            ).length,
            icon: Database,
          },
          {
            label: 'Successful recall operations',
            value: operations.filter(
              op => op.type === 'Recall' && op.status === 'Success'
            ).length,
            icon: Search,
          },
        ].map(stat => (
          <div
            key={stat.label}
            className="rounded-lg border bg-surface p-5"
          >
            <div className="flex items-center justify-between text-sm text-ink-2">
              {stat.label}
              <stat.icon size={18} />
            </div>

            <div className="mt-3 text-3xl font-semibold text-ink">
              {stat.value}
            </div>

            <p className="mt-1 text-xs text-ink-3">
              Current session
            </p>
          </div>
        ))}
      </div>

      {/* Add and search memory */}

      <div className="grid items-start gap-6 xl:grid-cols-[1fr_1.4fr]">

        <section className="rounded-lg border bg-surface">

          <div className="border-b p-5">
            <h2 className="flex items-center gap-2 font-semibold">
              <Plus size={18} />
              Add brand memory
            </h2>

            <p className="mt-1 text-sm text-ink-2">
              Teach EchoMind something useful about your brand.
            </p>
          </div>

          <div className="space-y-4 p-5">

            <div>
              <label
                htmlFor="memory-category"
                className="mb-2 block text-sm font-medium"
              >
                Memory category
              </label>

              <select
                id="memory-category"
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="w-full rounded-md border bg-surface px-3 py-2.5 text-sm"
              >
                <option>Brand knowledge</option>
                <option>Audience feedback</option>
                <option>Campaign performance</option>
                <option>Content preference</option>
                <option>Brand guidelines</option>
                <option>Customer insight</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="memory-content"
                className="mb-2 block text-sm font-medium"
              >
                Memory content
              </label>

              <textarea
                id="memory-content"
                value={content}
                maxLength={9900}
                onChange={e => setContent(e.target.value)}
                placeholder="Example: GlowTheory customers prefer educational skincare videos over promotional posts."
                className="min-h-40 w-full resize-y rounded-md border bg-surface p-3 text-sm leading-relaxed"
              />

              <p className="mt-1 text-right text-xs text-ink-3">
                {content.length} / 9900
              </p>
            </div>

            <button
              onClick={handleRetain}
              disabled={saving || !content.trim()}
              className="flex w-full items-center justify-center gap-2 rounded-md bg-accent px-4 py-3 text-sm font-medium text-white hover:bg-accent-hover disabled:opacity-50"
            >
              {saving
                ? <Loader2 size={16} className="animate-spin" />
                : <Database size={16} />
              }

              {saving ? 'Storing memory...' : 'Store memory'}
            </button>

            <p className="text-xs leading-relaxed text-ink-2">
              Memories are submitted to the Hindsight backend
              for retrieval during future AI interactions.
            </p>

          </div>
        </section>

        {/* Memory search */}

        <section className="rounded-lg border bg-surface">

          <div className="border-b p-5">
            <h2 className="flex items-center gap-2 font-semibold">
              <Search size={18} />
              Search brand memories
            </h2>

            <p className="mt-1 text-sm text-ink-2">
              Find relevant knowledge using natural language.
            </p>
          </div>

          <div className="space-y-4 p-5">

            <form
              className="flex gap-2"
              onSubmit={e => {
                e.preventDefault()
                handleSearch()
              }}
            >
              <input
                value={query}
                maxLength={2000}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search brand knowledge..."
                className="min-w-0 flex-1 rounded-md border bg-surface px-3 py-2.5 text-sm"
              />

              <button
                type="submit"
                disabled={searching || !query.trim()}
                className="flex items-center gap-2 rounded-md bg-accent px-4 py-2 text-sm text-white disabled:opacity-50"
              >
                {searching
                  ? <Loader2 size={16} className="animate-spin" />
                  : <Search size={16} />
                }
                Search
              </button>
            </form>

            <div className="flex flex-wrap gap-2">
              {[
                'Brand preferences',
                'Customer concerns',
                'Content strategy',
                'Campaign insights',
              ].map(item => (
                <button
                  key={item}
                  disabled={searching}
                  onClick={() => handleSearch(item)}
                  className="rounded-md border px-3 py-1.5 text-xs text-ink-2 hover:bg-muted disabled:opacity-50"
                >
                  {item}
                </button>
              ))}
            </div>

            <div className="border-t pt-4">

              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-sm font-semibold">
                  Retrieved memories
                </h3>

                <span className="text-xs text-ink-2">
                  {memories.length} results
                </span>
              </div>

              {searching ? (
                <div className="flex items-center justify-center gap-2 py-12 text-sm text-ink-2">
                  <Loader2 size={20} className="animate-spin" />
                  Retrieving memories...
                </div>
              ) : memories.length > 0 ? (
                <div className="max-h-[500px] space-y-3 overflow-y-auto">
                  {memories.map((memory, index) => (
                    <div
                      key={index}
                      className="rounded-md border p-4"
                    >
                      <div className="mb-2 flex items-center gap-2 text-xs font-medium text-accent">
                        <Brain size={15} />
                        Memory {index + 1}
                      </div>

                      <p className="text-sm leading-relaxed text-ink">
                        {memory}
                      </p>

                      <p className="mt-3 text-xs text-ink-3">
                        Source: Hindsight retrieval
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center rounded-md border border-dashed py-12 text-center">
                  <Database size={30} className="mb-3 text-ink-3" />

                  <p className="font-medium">
                    {searched
                      ? 'No memories returned'
                      : 'Search your memory bank'}
                  </p>

                  <p className="mt-1 px-4 text-sm text-ink-2">
                    {searched
                      ? 'Try another query or allow time for indexing.'
                      : 'Enter a query to retrieve relevant brand knowledge.'}
                  </p>
                </div>
              )}

            </div>
          </div>
        </section>
      </div>

      {/* Operation history */}

      <section className="rounded-lg border bg-surface">

        <div className="border-b p-5">
          <h2 className="flex items-center gap-2 font-semibold">
            <Clock size={18} />
            Memory operation history
          </h2>

          <p className="mt-1 text-sm text-ink-2">
            Retain and recall activity during this browser session.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead className="border-b bg-muted text-ink-2">
              <tr>
                <th className="p-4 font-medium">Operation</th>
                <th className="p-4 font-medium">Description</th>
                <th className="p-4 font-medium">Time</th>
                <th className="p-4 font-medium">Status</th>
              </tr>
            </thead>

            <tbody>
              {operations.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="p-10 text-center text-ink-2"
                  >
                    No memory operations recorded yet.
                  </td>
                </tr>
              ) : (
                operations.map(operation => (
                  <tr key={operation.id} className="border-b">
                    <td className="p-4 font-medium">
                      {operation.type}
                    </td>

                    <td className="max-w-md break-words p-4">
                      {operation.description}
                    </td>

                    <td className="whitespace-nowrap p-4 text-ink-2">
                      {operation.time}
                    </td>

                    <td className="p-4">
                      <span
                        className={
                          operation.status === 'Success'
                            ? 'text-success'
                            : 'text-error'
                        }
                      >
                        {operation.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

    </div>
  )
}
