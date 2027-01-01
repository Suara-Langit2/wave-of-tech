import './App.css'
import AuthPanel from './components/AuthPanel'
import PostCard from './components/PostCard'
import PostForm from './components/PostForm'
import CommentForm from './components/CommentForm'
import { useForum } from './hooks/useForum'

function App() {
  const {
    topics, loading, loadError, retryLoad,
    newTitle, setNewTitle, newBody, setNewBody, postError, editingId,
    newCommentBody, setNewCommentBody, selectedTopic, visiblePosts,
    selectedPost, visibleComments, removeLastPost, addPost, startEditing,
    cancelEditing, addComment, openPost, selectTopic, closePost,
  } = useForum()

  return (
    <>
      <header>
        <h1>Wave of Tech (WoT)</h1>
        <p>A place where tech enthusiasts can learn together</p>
      </header>

      <main>
        <AuthPanel />
        {loading && <p role="status">Loading discussions…</p>}
        {loadError && <div role="alert"><p>{loadError}</p><button type="button" onClick={retryLoad}>Retry</button></div>}
        {!loading && !loadError && <>
        <p>Saved discussions load from the database. The practice edit and comment controls below change this page only; refreshing discards those edits.</p>
        <section className="topics">
          <h2>Discussion Topics</h2>
          <ul>
            {topics.map((topic) => (
            <li key={topic.id}>
              <button
                type="button"
                onClick={() => selectTopic(topic.id)}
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
          <PostForm title={newTitle} body={newBody} error={postError}
            isEditing={editingId !== null} onTitleChange={setNewTitle}
            onBodyChange={setNewBody} onSubmit={addPost} onCancel={cancelEditing} />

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
                onClick={closePost}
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
              <CommentForm body={newCommentBody} onBodyChange={setNewCommentBody}
                onSubmit={addComment} />
            </section>
          )}
        </section>
        </>}
      </main>
    </>
  )
}

export default App
