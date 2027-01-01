import type { ForumPost, Topic } from '../types/forum'

export const initialPosts: ForumPost[] = [
  {
    id: 1,
    title: "pertama",
    author: "Suara",
    body: "Halo",
    topicId: 1 
  },
  {
    id: 2,
    title: "kedua",
    author: "hanif",
    body: "Semua",
    topicId: 2
  },
  {
    id: 3,
    title: "ketiga",
    author: "langit",
    body: "Nya",
    topicId: 3 
  }
]

export const topics: Topic[] = [
  { id: 1, name: 'Programming Languages & OOP' },
  { id: 2, name: 'Web Development' },
  { id: 3, name: 'AI & Machine Learning' }
]

