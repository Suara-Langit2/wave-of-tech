type PostStatus = "draft" | "published"
type Post = {
    id: number
    title: string
    author: string 
    summary?: string
    status: PostStatus
}

const firstPost: Post = {
    id: 1,
    title: "First Post",
    author: "SL",
    summary: "this is the first one",
    status: "published"
}

const secondPost: Post = {
    id: 2,
    title: "Second Post",
    author: "FH",
    status: "draft"
}

const posts: Post[] = [firstPost, secondPost]

// function change(oldpost: Post, newauthor: string): Post{
//     return{
//         ...oldpost,
//         author: newauthor
//     }
// }

// const guestPost = change(secondPost, "Guest")

function getSummary(thePost: Post): string{
    if(thePost.summary !== undefined){
        return thePost.summary
    }
    return "No Summary Provided"
}

function getPublishedPosts(allPosts: Post[]): Post[]{
    return allPosts.filter((item) => item.status === "published")
}

function publishPost(original: Post): Post{
    return{
        ...original,
        status: "published"
    }
}

const publishedSecondPost = publishPost(secondPost)

console.log(secondPost.status)
console.log(publishedSecondPost.status)
console.log(getSummary(firstPost))
console.log(getSummary(secondPost))
console.log(getPublishedPosts(posts))

export {}

