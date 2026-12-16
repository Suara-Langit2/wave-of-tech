import './App.css'
import PostCard from './components/PostCard'

type ForumPost = {
  id: number
  title: string
  author: string
  body: string
}

const posts: ForumPost[] = [
  {
    id: 1,
    title: "pertama",
    author: "fadlan",
    body: "react"
  },
  {
    id: 2,
    title: "kedua",
    author: "hanif",
    body: "js"
  },
  {
    id: 3,
    title: "ketiga",
    author: "langit",
    body: "json"
  }
]

function App() {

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
