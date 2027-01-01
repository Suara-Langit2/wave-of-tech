import { useState } from 'react'
import type { ForumPost, ForumComment } from '../types/forum'
import { initialPosts, topics } from '../data/sampleData'

export function useForum() {
  const [posts, setPosts] = useState<ForumPost[]>(initialPosts)
  const [newTitle, setNewTitle] = useState('')
  const [newBody, setNewBody] = useState('')
  const [postError, setPostError] = useState('')
  const [editingId, setEditingId] = useState<number | null>(null)
  const [selectedTopicId, setSelectedTopicId] = useState(2)
  const [selectedPostId, setSelectedPostId] = useState<number | null>(null)
  const [comments, setComments] = useState<ForumComment[]>([])
  const [newCommentBody, setNewCommentBody] = useState('')
  const selectedTopic = topics.find(
    (topic) => topic.id === selectedTopicId
  )
  const visiblePosts = posts.filter(
    (post) => post.topicId === selectedTopicId
  )
  const selectedPost = visiblePosts.find(
    (post) => post.id === selectedPostId
  )
  const visibleComments = comments.filter(
    (comment) => comment.postId === selectedPostId
  )

  function removeLastPost() {
    const lastVisiblePost = visiblePosts[visiblePosts.length - 1]

    if (!lastVisiblePost) {
      return
    }

    setPosts((currentPosts) =>
      currentPosts.filter((post) => post.id !== lastVisiblePost.id)
    )

    setComments((currentComments) =>
      currentComments.filter(
        (comment) => comment.postId !== lastVisiblePost.id
      )
    )

    if (selectedPostId === lastVisiblePost.id) {
      setSelectedPostId(null)
      setNewCommentBody('')
    }
  }

  function addPost() {
    const title = newTitle.trim()
    const body = newBody.trim()

    if (title === '' || body === '') {
      setPostError('Please enter both a title and a body.')
      return
    }

    setPostError('')
    if (editingId !== null) {
      setPosts((currentPosts) =>
        currentPosts.map((post) => {
          if (post.id === editingId) {
            return {
              ...post,
              title: title,
              body: body
            }
          }

          return post
        })
      )

      setEditingId(null)
      setNewTitle('')
      setNewBody('')
      return
    }
    setPosts((currentPosts) => {
      const nextId =
        Math.max(0, ...currentPosts.map((post) => post.id)) + 1
    
      return [
        ...currentPosts,
        {
          id: nextId,
          title: title,
          author: 'Langit',
          body: body,
          topicId: selectedTopicId
        }
      ]
    })

    setNewTitle('')
    setNewBody('')
  }

  function startEditing(post: ForumPost) {
    setEditingId(post.id)
    setNewTitle(post.title)
    setNewBody(post.body)
    setPostError('')
  }

  function cancelEditing() {
    setEditingId(null)
    setNewTitle('')
    setNewBody('')
    setPostError('')
  }

  function addComment() {
    const body = newCommentBody.trim()

    if (!selectedPost || body === '') {
      return
    }

    setComments((currentComments) => {
      const nextId =
        Math.max(0, ...currentComments.map((comment) => comment.id)) + 1

      return [
        ...currentComments,
        {
          id: nextId,
          postId: selectedPost.id,
          author: 'Langit',
          body: body
        }
      ]
    })

    setNewCommentBody('')
  }

  function openPost(postId: number) {
    setSelectedPostId(postId)
    setNewCommentBody('')
  }



  function selectTopic(topicId: number) {
    setSelectedTopicId(topicId)
    setSelectedPostId(null)
    setNewCommentBody('')
  }

  function closePost() {
    setSelectedPostId(null)
    setNewCommentBody('')
  }

  return {
    newTitle, setNewTitle, newBody, setNewBody, postError, editingId,
    newCommentBody, setNewCommentBody, selectedTopic, visiblePosts,
    selectedPost, visibleComments, removeLastPost, addPost, startEditing,
    cancelEditing, addComment, openPost, selectTopic, closePost,
  }
}
