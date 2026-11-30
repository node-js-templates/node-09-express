# Node.js Practical

## Express

Build an API for articles and their comments.

An article has `id`, `title`, `description`, and `comments`.
A comment has `id` and `content`. Keep any other comment properties that are already in the data file.

Handler names and success response bodies are documented in the controller files. Set every status code explicitly.

## Routes

| Method | URL | Middleware, then handler | Status |
| --- | --- | --- | --- |
| `GET` | `/api/v1/articles` | `getAllArticles` | 200 |
| `POST` | `/api/v1/articles` | `checkArticle`, `postArticle` | 201 |
| `GET` | `/api/v1/articles/:id` | `articleController.checkId`, `getArticle` | 200 |
| `PATCH` | `/api/v1/articles/:id` | `articleController.checkId`, `patchArticle` | 200 |
| `DELETE` | `/api/v1/articles/:id` | `articleController.checkId`, `deleteArticle` | 200 |
| `GET` | `/api/v1/articles/:id/comments` | `articleController.checkId`, `getAllArticleComments` | 200 |
| `POST` | `/api/v1/articles/:id/comments` | `articleController.checkId`, `checkArticleComment`, `postArticleComment` | 201 |
| `GET` | `/api/v1/articles/:id/comments/:commentId` | both `checkId` middlewares, `getArticleComment` | 200 |
| `DELETE` | `/api/v1/articles/:id/comments/:commentId` | both `checkId` middlewares, `deleteArticleComment` | 200 |

`GET /api/v1/articles?title=` returns articles whose title contains the query value. The match is case insensitive.

## Files

| File | Responsibility |
| --- | --- |
| `app.js` | Mount the article router at `/api/v1/articles` |
| `routes/articleRoutes.js` | Article routes. Mount the comment router here at `/:id/comments` |
| `routes/articleCommentRouter.js` | Comment routes |
| `controllers/articleController.js` | Article handlers and `checkId`, `checkArticle` |
| `controllers/articleCommentController.js` | Comment handlers and `checkId`, `checkArticleComment` |

Comment handlers must see the article id in `req.params.id`. A child router does not receive the parent `:id` unless you opt in.

## Handlers

- Signature is `(req, res, next)`. Read ids from `req.params`.
- `req.params.id` and `req.params.commentId` are strings. Stored ids are numbers. Compare them as numbers.
- Call `readArticlesSync()` inside the function that needs the list.
- After creating, updating, or deleting, save with `writeArticles(articles, callback)` and send the response from that callback.
- Keep the saved list available to the next request. Read inside the function instead of caching one array for the life of the module.

### Ids

- New article id = id of the last article in the list + 1. An empty list gets `0`. Use the last item's id, not the array length.
- New comment id = id of the last comment on that article + 1. An article with no comments gets `0`.
- If the create-article body has no `comments` array, store `comments: []`.
- `PATCH` overwrites only properties present in the body.

## Validation

Unknown article id → `404`:

```json
{
  "status": "fail",
  "message": "Invalid article id"
}
```

Unknown comment id → `404`:

```json
{
  "status": "fail",
  "message": "Invalid comment id"
}
```

`checkArticle`: `title` must be a non-empty string. Missing or `""` → `400`:

```json
{
  "status": "fail",
  "message": "Title is required"
}
```

`checkArticleComment`: `content` must be a non-empty string. Missing or `""` → `400`:

```json
{
  "status": "fail",
  "message": "Content is required"
}
```
