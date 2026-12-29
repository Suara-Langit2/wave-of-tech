# Wave of Tech — Database Design

## Tables

- users: One row per account, containing its username and authentication information.
- topics: One row per discussion category, containing its name and creator.
- posts: One row per discussion post, containing its title, body, author, and topic.
- comments: One row per comment, containing its body, author, and parent post.

## Keys and relationships

- users.id: primary key
- topics.id: primary key
- posts.id: primary key
- comments.id: primary key

- posts.author_id references: users.id
- posts.topic_id references: topics.id
- comments.author_id references: users.id
- comments.post_id references: posts.id

## Users table

Each row represents one user account.

| Column | Data type | Rules | Purpose |
| --- | --- | --- | --- |
| 'id' | INTEGER | PRIMARY KEY | Identifies the account |
| username | TEXT | NOT NULL, UNIQUE | Identifies the user during login and discussions |
| password_hash | TEXT | NOT NULL | Stores the password hash, not the original password |
| created_at | TEXT | NOT NULL | Records when the account was created |

## Topics table

Each row represents one topic discussion.

| Column | Data type | Rules | Purpose |
| --- | --- | --- | --- |
| id | INTEGER | PRIMARY KEY | Identifies the topic |
| name | TEXT | NOT NULL, UNIQUE | Identifies the name of the topic |
| creator_id | INTEGER | NOT NULL, FOREIGN KEY → users.id | Identifies the users who created the topic |
| created_at | TEXT | NOT NULL | Records when the topic was created |

## Posts table

Each row represents one discussion post.

| Column | Data type | Rules | Purpose |
| --- | --- | --- | --- |
| id | INTEGER | PRIMARY KEY | Identifies the post |
| title | TEXT | NOT NULL | Stores the title of the post |
| body | TEXT | NOT NULL | Stores the body or the content of the post |
| author_id | INTEGER | NOT NULL, FOREIGN KEY → users.id | Identifies the author that write the post |
| topic_id | INTEGER | NOT NULL, FOREIGN KEY → topics.id | Identifies the topic which the post belongs to |
| created_at | TEXT | NOT NULL | Records when the post was created |

## Comments table

Each row represents one comment under a discussion post.

| Column | Data type | Rules | Purpose |
| --- | --- | --- | --- |
| id | INTEGER | PRIMARY KEY | Identifies the comment |
| body | TEXT | NOT NULL | Stores the body or the content of the comment |
| author_id | INTEGER | NOT NULL, FOREIGN KEY → users.id | Identifies the author that write the comment |
| post_id | INTEGER | NOT NULL, FOREIGN KEY → posts.id | Identifies the topic which the comment belongs to |
| created_at | TEXT | NOT NULL | Records when the comment was created |

## Deletion rules

- Deleting a post also deletes its comments.
- A topic can be deleted only when it contains no posts.
- Deleting a comment leaves its parent post unchanged.
- Account deletion is outside the first version's scope.

## Relationship diagram

```mermaid
erDiagram
    USERS ||--o{ TOPICS : creates
    USERS ||--o{ POSTS : writes
    USERS ||--o{ COMMENTS : writes
    TOPICS ||--o{ POSTS : contains
    POSTS ||--o{ COMMENTS : contains
```
