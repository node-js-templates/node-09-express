const express = require('express');

// Define routes for GET, POST, PATCH, and DELETE.
// articleController.checkArticle must run before articleController.postArticle.
// articleController.checkId must run first on routes that have :id.
// Mount articleCommentRouter at /:id/comments.
// Handlers in that router must still receive the article id as req.params.id.

const router = express.Router();

module.exports = router;
