import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'


import { useState } from "react";
import {
  Send, Brain, Database, Copy,
  Loader2, AlertCircle, MessageSquare, Plus
} from "lucide-react";
import { askAgent } from "../lib/api";

interface Message {
  role: "user" | "assistant";
  content: string;
  memories?: string[];
}

const suggestions = [
  "Suggest five Instagram content ideas for GlowTheory.",
  "What type of content should our brand focus on?",
  "Write an educational skincare caption.",
  "What are our customers' recurring concerns?",
];

export default function AIAgent() {
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [useMemory, setUseMemory] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState<number | null>(null);

  async function handleSend(value = prompt) {
    const question = value.trim();
    if (!question || loading) return;

    setError("");
    setPrompt("");
    setLoading(true);

    setMessages(prev => [
      ...prev,
      { role: "user", content: question }
    ]);

    try {
      const response = await askAgent(question, useMemory);

      setMessages(prev => [
        ...prev,
        {
          role: "assistant",
          content: response.answer,
          memories: response.memories
        }
      ]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Request failed."
      );
      setPrompt(question);
    } finally {
      setLoading(false);
    }
  }

  async function copyAnswer(content: string, index: number) {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(index);
    } catch {
      setError("Unable to copy the response.");
    }
  }

  return (
    <div className="p-4 md:p-8 space-y-6 text-ink">

      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-ink-2">
            Workspace / AI Agent
          </p>
          <h1 className="text-2xl font-semibold mt-2">
            AI Agent Workspace
          </h1>
          <p className="text-sm text-ink-2 mt-1">
            Generate brand-aware recommendations using
            historical knowledge and audience insights.
          </p>
        </div>

        <button
          disabled={loading}
          onClick={() => {
            setMessages([]);
            setError("");
            setPrompt("");
            setCopied(null);
          }}
          className="flex items-center gap-2 border border-line rounded-md px-4 py-2 text-sm disabled:opacity-50"
        >
          <Plus size={16} />
          New session
        </button>
      </header>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_300px] gap-6">

        <section className="bg-surface border border-line rounded-lg overflow-hidden">

          <div className="flex flex-wrap items-center justify-between gap-3 p-4 border-b border-line">
            <div className="flex items-center gap-3">
              <Brain size={20} />
              <div>
                <h2 className="font-medium">EchoMind Agent</h2>
                <p className="text-xs text-ink-2">
                  Groq · GPT-OSS 120B
                </p>
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={useMemory}
                disabled={loading}
                onChange={e => setUseMemory(e.target.checked)}
              />
              Use brand memory
            </label>
          </div>

          <div className="min-h-[400px] max-h-[600px] overflow-y-auto p-6 space-y-6">

            {messages.length === 0 && (
              <div className="py-10">
                <MessageSquare
                  size={28}
                  className="text-ink-2 mb-4"
                />

                <h2 className="text-xl font-semibold">
                  What would you like to explore?
                </h2>

                <p className="text-sm text-ink-2 mt-2">
                  Ask about content strategy, audience
                  preferences or brand recommendations.
                </p>

                <div className="grid sm:grid-cols-2 gap-3 mt-6">
                  {suggestions.map(item => (
                    <button
                      key={item}
                      onClick={() => handleSend(item)}
                      className="border border-line rounded-md p-4 text-left text-sm hover:bg-blue-500/5"
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((message, index) => (
              <div key={index} className="space-y-2">

                <div className="text-xs font-semibold text-ink-2 uppercase tracking-wide">
                  {message.role === "user" ? "You" : "EchoMind"}
                </div>

                <div className="border border-line rounded-md p-4 text-sm leading-relaxed  break-words">
                  <div className="agent-markdown">
  <ReactMarkdown remarkPlugins={[remarkGfm]}>
    {message.content}
  </ReactMarkdown>
</div>
                </div>

                {message.role === "assistant" && (
                  <button
                    onClick={() => copyAnswer(message.content, index)}
                    className="flex items-center gap-2 text-xs text-ink-2"
                  >
                    <Copy size={14} />
                    {copied === index ? "Copied" : "Copy response"}
                  </button>
                )}

                {message.memories &&
                  message.memories.length > 0 && (
                    <details className="border border-line rounded-md p-3">
                      <summary className="cursor-pointer text-sm font-medium">
                        Memory evidence ({message.memories.length})
                      </summary>

                      <div className="mt-3 space-y-2">
                        {message.memories.map((memory, i) => (
                          <div
                            key={i}
                            className="text-xs border border-line rounded p-3"
                          >
                            {memory}
                          </div>
                        ))}
                      </div>
                    </details>
                  )}
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-3 text-sm text-ink-2">
                <Loader2 size={18} className="animate-spin" />
                {useMemory
                  ? "Retrieving brand knowledge and generating response..."
                  : "Generating response..."}
              </div>
            )}

            {error && (
              <div role="alert" className="flex items-center gap-2 text-red-600 text-sm">
                <AlertCircle size={18} />
                {error}
              </div>
            )}
          </div>

          <form
            onSubmit={e => {
              e.preventDefault();
              handleSend();
            }}
            className="border-t border-line p-4"
          >
            <textarea
              value={prompt}
              onChange={e => setPrompt(e.target.value)}
              placeholder="Ask EchoMind about your brand..."
              rows={3}
              className="w-full bg-transparent border border-line rounded-md p-3 text-sm resize-y outline-none focus:border-blue-600"
            />

            <div className="flex items-center justify-between mt-3 gap-3">
              <span className="text-xs text-ink-2">
                {useMemory ? "Memory enabled" : "Memory disabled"}
              </span>

              <button
                type="submit"
                disabled={loading || !prompt.trim()}
                className="bg-blue-700 hover:bg-blue-800 text-white rounded-md px-4 py-2 text-sm flex items-center gap-2 disabled:opacity-50"
              >
                {loading
                  ? <Loader2 size={16} className="animate-spin" />
                  : <Send size={16} />}
                Send message
              </button>
            </div>
          </form>
        </section>

        <aside className="space-y-4">

          <div className="bg-surface border border-line rounded-lg p-5">
            <div className="flex items-center gap-2 mb-4">
              <Database size={18} />
              <h2 className="font-semibold text-sm">
                Agent configuration
              </h2>
            </div>

            <div className="space-y-4 text-sm">
              <div>
                <p className="text-xs text-ink-2">Demo brand</p>
                <p className="font-medium mt-1">GlowTheory</p>
              </div>

              <div>
                <p className="text-xs text-ink-2">Language model</p>
                <p className="font-medium mt-1">GPT-OSS 120B</p>
              </div>

              <div>
                <p className="text-xs text-ink-2">Inference provider</p>
                <p className="font-medium mt-1">Groq</p>
              </div>

              <div>
                <p className="text-xs text-ink-2">Memory provider</p>
                <p className="font-medium mt-1">Hindsight</p>
              </div>

              <div>
                <p className="text-xs text-ink-2">Memory mode</p>
                <p className="font-medium mt-1">
                  {useMemory ? "Enabled" : "Disabled"}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-surface border border-line rounded-lg p-5">
            <h2 className="font-semibold text-sm mb-3">
              How it works
            </h2>
            <div className="space-y-3 text-sm text-ink-2">
              <p>01. Submit your business question.</p>
              <p>02. Retrieve relevant brand memories when enabled.</p>
              <p>03. Generate a response using the language model.</p>
              <p>04. Review available memory evidence.</p>
            </div>
          </div>

        </aside>
      </div>
    </div>
  );
}
