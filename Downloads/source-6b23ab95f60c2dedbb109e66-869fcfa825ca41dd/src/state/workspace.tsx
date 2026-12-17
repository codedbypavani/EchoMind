import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { DEMO_BRAND, DEMO_CAMPAIGNS, DEMO_COMMENTS, DEMO_POSTS, type Post } from '@/data/demo'

/**
 * Workspace data for the demo brand. Records live in memory for this browser session and
 * reset on reload; the database milestone swaps this provider for API-backed queries.
 */
function useWorkspaceState() {
  const [posts, setPosts] = useState<Post[]>(DEMO_POSTS)
  const [edited, setEdited] = useState(false)

  const addPosts = useCallback((items: Omit<Post, 'id'>[]) => {
    setPosts((prev) => {
      let n = prev.length
      const created = items.map((item) => ({ ...item, id: `post_local_${Date.now().toString(36)}_${(n++).toString(36)}` }))
      return [...created, ...prev]
    })
    setEdited(true)
  }, [])

  const updatePost = useCallback((id: string, patch: Partial<Post>) => {
    setPosts((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch, id } : p)))
    setEdited(true)
  }, [])

  const deletePosts = useCallback((ids: string[]) => {
    const set = new Set(ids)
    setPosts((prev) => prev.filter((p) => !set.has(p.id)))
    setEdited(true)
  }, [])

  const resetDemo = useCallback(() => {
    setPosts(DEMO_POSTS)
    setEdited(false)
  }, [])

  return {
    brand: DEMO_BRAND,
    campaigns: DEMO_CAMPAIGNS,
    comments: DEMO_COMMENTS,
    posts,
    edited,
    addPosts,
    updatePost,
    deletePosts,
    resetDemo,
  }
}

type Workspace = ReturnType<typeof useWorkspaceState>
const Ctx = createContext<Workspace | null>(null)

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const ws = useWorkspaceState()
  return <Ctx.Provider value={ws}>{children}</Ctx.Provider>
}

export function useWorkspace() {
  const ws = useContext(Ctx)
  if (!ws) throw new Error('useWorkspace must be used inside WorkspaceProvider')
  return ws
}

export function useCampaignName() {
  const { campaigns } = useWorkspace()
  return useMemo(() => {
    const map = new Map(campaigns.map((c) => [c.id, c.name]))
    return (id: string | null) => (id ? (map.get(id) ?? 'Unknown campaign') : '—')
  }, [campaigns])
}
