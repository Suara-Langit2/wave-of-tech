export type ForumPost = {
  id: number
  title: string
  author: string
  body: string
  topicId: number 
}

export type Topic = {
  id: number 
  name: string 
}

export type ForumComment = {
  id: number
  postId: number
  author: string
  body: string
}

