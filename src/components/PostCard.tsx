type PostCardProps = {
  title: string 
  author: string
  body: string
  onOpen: () => void
}

function PostCard(props: PostCardProps) {
  return (
    <article className="post-card">
      <h3>{props.title}</h3>
      <p>By {props.author}</p>
      <p>{props.body}</p>
      <button type="button" onClick={props.onOpen}>
        Open discussion
      </button>
    </article>
  )
} 

export default PostCard
