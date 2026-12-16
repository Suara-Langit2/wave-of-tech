type PostCardProps = {
  title: string 
  author: string
  body: string
}

function PostCard(props: PostCardProps) {
  return (
    <article className="post-card">
      <h3>{props.title}</h3>
      <p>By {props.author}</p>
      <p>{props.body}</p>
    </article>
  )
} 

export default PostCard
