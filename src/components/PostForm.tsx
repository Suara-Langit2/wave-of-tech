type PostFormProps = {
  title: string
  body: string
  error: string
  isEditing: boolean
  onTitleChange: (value: string) => void
  onBodyChange: (value: string) => void
  onSubmit: () => void
  onCancel: () => void
}

export default function PostForm(props: PostFormProps) {
  return (
    <form className="comment-form" onSubmit={(event) => {
      event.preventDefault()
      props.onSubmit()
    }}>
      <p>{props.isEditing ? 'Edit a post' : 'Create a post'}</p>
      <label htmlFor="new-post-title">New post title</label>
      <input id="new-post-title" type="text" value={props.title}
        onChange={(event) => props.onTitleChange(event.target.value)} />
      <label htmlFor="new-post-body">Post body</label>
      <textarea id="new-post-body" name="postBody" rows={4} value={props.body}
        onChange={(event) => props.onBodyChange(event.target.value)} />
      <p>Preview: {props.title}</p>
      {props.error !== '' && <p role="alert">{props.error}</p>}
      <button type="submit">{props.isEditing ? 'Save changes' : 'Add post'}</button>
      {props.isEditing && <button type="button" onClick={props.onCancel}>Cancel editing</button>}
    </form>
  )
}
