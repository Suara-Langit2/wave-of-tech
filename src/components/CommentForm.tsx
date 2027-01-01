type CommentFormProps = {
  body: string
  onBodyChange: (value: string) => void
  onSubmit: () => void
}

export default function CommentForm(props: CommentFormProps) {
  return (
    <form className="comment-form" onSubmit={(event) => {
      event.preventDefault()
      props.onSubmit()
    }}>
      <label htmlFor="comment-body">Your Comment</label>
      <textarea id="comment-body" name="comment" rows={4} value={props.body}
        onChange={(event) => props.onBodyChange(event.target.value)} />
      <button type="submit">Post Comment</button>
    </form>
  )
}
