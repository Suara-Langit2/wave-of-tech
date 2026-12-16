import './App.css'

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
          <h3>How can I learn Web Development Without Feeling Overwhelmed?</h3>
          <p>I feel so overwhelmed by the sheer amount of information that I have to learn in order to enter the world of web dev</p>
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
