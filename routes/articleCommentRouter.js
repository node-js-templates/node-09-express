const express = require('express');

// Define routes for GET, POST, and DELETE.
// articleController.checkId must run before every route.
// articleCommentController.checkId must run before getArticleComment and deleteArticleComment.
// articleCommentController.checkArticleComment must run before postArticleComment.
// req.params.id is the article id. req.params.commentId is the comment id. Both are strings.

const router = express.Router();

module.exports = router;
