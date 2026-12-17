const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:8000";

export interface AgentResponse {
  answer: string;
  memories?: string[];
}

export interface MemorySearchResponse {
  count: number;
  memories: string[];
}

export interface ComparisonResponse {
  without_memory: AgentResponse;
  with_memory: AgentResponse;
}

async function postRequest<T>(
  endpoint: string,
  body: object
): Promise<T> {
  const response = await fetch(`${API_URL}${endpoint}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => null);

    throw new Error(
      error?.detail || `Request failed: ${response.status}`
    );
  }

  return response.json();
}

export function askAgent(
  prompt: string,
  useMemory: boolean = true
): Promise<AgentResponse> {
  return postRequest("/api/agent/chat", {
    prompt,
    use_memory: useMemory,
  });
}

export function retainMemory(content: string): Promise<unknown> {
  return postRequest("/api/memory/retain", {
    content,
  });
}

export function searchMemories(
  query: string
): Promise<MemorySearchResponse> {
  return postRequest("/api/memory/search", {
    query,
  });
}

export function compareResponses(
  prompt: string
): Promise<ComparisonResponse> {
  return postRequest("/api/agent/compare", {
    prompt,
    use_memory: true,
  });
}