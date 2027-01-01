import type { Topic, ForumPost, ForumComment } from '../types/forum'

async function getJSON<T>(path: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(path, { signal })
  if (!response.ok) throw new Error(`Unable to load forum data (${response.status}).`)
  return response.json() as Promise<T>
}

export async function loadForum(signal: AbortSignal) {
  const [topics, posts, comments] = await Promise.all([
    getJSON<Topic[]>('/api/topics', signal),
    getJSON<ForumPost[]>('/api/posts', signal),
    getJSON<ForumComment[]>('/api/comments', signal),
  ])
  return { topics, posts, comments }
}
