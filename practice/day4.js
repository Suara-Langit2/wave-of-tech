const initialPosts = [
    {
        id: 1,
        title: "pertama",
        author: "Fadlan"
    },
    {
        id: 2,
        title: "kedua",
        author: "Hanif"
    }
]

const withNewPost = [...initialPosts, {id: 3, title: "ketiga", author: "haro"}]

const withEditedTitle = withNewPost.map((item) => {
    if(item.title === "kedua"){
        return{
            ...item,
            title: "second"
        }
    }
    return item
})

const afterRemoval = withEditedTitle.filter((item) => item.id !== 1)

console.log("Original: ", initialPosts)
console.log("Final: ", afterRemoval)
