import './App.css'
import PostCard from './components/PostCard'
import { useState } from 'react'

type ForumPost = {
  id: number
  title: string
  author: string
  body: string
  topicId: number 
}

type Topic = {
  id: number 
  name: string 
}

type ForumComment = {
  id: number
  postId: number
  author: string
  body: string
}

const initialPosts: ForumPost[] = [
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

const topics: Topic[] = [
  { id: 1, name: 'Programming Languages & OOP' },
  { id: 2, name: 'Web Development' },
  { id: 3, name: 'AI & Machine Learning' }
]

function App() {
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



  return (
    <>
      <header>
        <h1>Wave of Tech (WoT)</h1>
        <p>A place where tech enthusiasts can learn together</p>
      </header>

      <main>
        <section className="topics">
          <h2>Discussion Topics</h2>
          <ul>
            {topics.map((topic) => (
            <li key={topic.id}>
              <button
                type="button"
                onClick={() => {
                  setSelectedTopicId(topic.id)
                  setSelectedPostId(null)
                  setNewCommentBody('')
                }}
                disabled={editingId !== null}
              >
                {topic.name}
              </button>
            </li>
            ))}
          </ul>
        </section>

        <section id="web-development">
          <h2>{selectedTopic?.name ?? 'Select a topic'}</h2>
          <p>{visiblePosts.length} discussions</p>
          <button
            type="button"
            onClick={removeLastPost}
            disabled={editingId !== null || visiblePosts.length === 0}
          >
            Remove last post
          </button>
          <button
            type="button"
            disabled={visiblePosts.length === 0}
            onClick={() => startEditing(visiblePosts[0])}
          >
            Edit first post
          </button>
          <form
          className="comment-form"
          onSubmit={(event) => {
            event.preventDefault()
            addPost()
          }}
          >
            <p>
              {editingId === null ? 'Create a post' : 'Edit a post'}
            </p>
            <label htmlFor="new-post-title">New post title</label>
            <input
              id="new-post-title"
              type="text"
              value={newTitle}
              onChange={(event) => setNewTitle(event.target.value)}
            />
            <label htmlFor="new-post-body">Post body</label>
            <textarea
              id="new-post-body"
              name="postBody"
              rows={4}
              value={newBody}
              onChange={(event) => setNewBody(event.target.value)}
            />
            <p>Preview: {newTitle}</p>
            {postError !== '' && (
              <p role="alert">{postError}</p>
            )}
            <button type="submit">
              {editingId === null ? 'Add post' : 'Save changes'}
            </button>
            {editingId !== null && (
              <button type="button" onClick={cancelEditing}>
                Cancel editing
              </button>
            )}
          </form>

          {visiblePosts.length === 0 && (
            <p>No posts in this topic yet. Start a discussion!</p>
          )}
          
          {selectedPost === undefined && (
            <>
              {visiblePosts.map((post) => (
                <PostCard 
                key={post.id}
                title={post.title}
                author={post.author}
                body={post.body} 
                onOpen={() => openPost(post.id)}
                />
              ))}
            </>
          )}
          
          {selectedPost && (
            <section>
              <button
                type="button"
                onClick={() => {
                  setSelectedPostId(null)
                  setNewCommentBody('')
                }}
              >
                Back to posts
              </button>

              <h3>{selectedPost.title}</h3>
              <p>By {selectedPost.author}</p>
              <p>{selectedPost.body}</p>
              <h4>Comments ({visibleComments.length})</h4>
              {visibleComments.map((comment) => (
                <article key={comment.id}>
                  <p>By {comment.author}</p>
                  <p>{comment.body}</p>
                </article>
              ))}
              <h3>Leave a comment</h3>
              <form
                className="comment-form"
                onSubmit={(event) => {
                  event.preventDefault()
                  addComment()
                }}
              >
                <label htmlFor="comment-title">Comment Title (Optional)</label>
                <input type="text" id="comment-title" name="commentTitle" />
                <label htmlFor="comment-body">Your Comment</label>
                <textarea 
                id="comment-body" name="comment" rows={4} 
                value={newCommentBody} onChange={(event) => setNewCommentBody(event.target.value)} />
                <button type="submit">Post Comment</button>
              </form>
            </section>
          )}
        </section>
      </main>
    </>
  )
}

export default App
