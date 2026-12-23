import './App.css'
import PostCard from './components/PostCard'
import { useState } from 'react'

type ForumPost = {
  id: number
  title: string
  author: string
  body: string
}

const initialPosts: ForumPost[] = [
  {
    id: 1,
    title: "pertama",
    author: "fadlan",
    body: "Halo"
  },
  {
    id: 2,
    title: "kedua",
    author: "hanif",
    body: "Semua"
  },
  {
    id: 3,
    title: "ketiga",
    author: "langit",
    body: "Nya"
  }
]

function App() {
  const [posts, setPosts] = useState<ForumPost[]>(initialPosts)
  const [newTitle, setNewTitle] = useState('')
  const [newBody, setNewBody] = useState('')
  const [postError, setPostError] = useState('')
  const [editingId, setEditingId] = useState<number | null>(null)
  function removeLastPost() {
    setPosts((currentPosts) => currentPosts.slice(0, -1))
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
          author: 'Fadlan',
          body: body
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
            <li>Programming Languages &amp; OOP</li>
            <li>
              <a href="#web-development">Web Development</a>
            </li>
            <li>AI &amp; Machine Learning</li>
          </ul>
        </section>

        <section id="web-development">
          <h2>Web Development</h2>
          <p>{posts.length} discussion</p>
          <button
            type="button"
            onClick={removeLastPost}
            disabled={editingId !== null || posts.length === 0}
          >
            Remove last post
          </button>
          <button
            type="button"
            disabled={posts.length === 0}
            onClick={() => startEditing(posts[0])}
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
          {posts.map((post) => (
            <PostCard 
            key={post.id}
            title={post.title}
            author={post.author}
            body={post.body} 
            />
            ))}
          <h3>Leave a comment</h3>
          <form className="comment-form">
            <label htmlFor="comment-title">Comment Title (Optional)</label>
            <input type="text" id="comment-title" name="commentTitle" />
            <label htmlFor="comment-body">Your Comment</label>
            <textarea id="comment-body" name="comment" rows={4} />
            <button type="button">Post Comment</button>
          </form>
        </section>
      </main>
    </>
  )
}

export default App
