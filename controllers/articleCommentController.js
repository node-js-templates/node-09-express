// Students call these inside the handlers below.
// eslint-disable-next-line no-unused-vars
const { readArticlesSync, writeArticles } = require('../dev-data/utils');

// Call readArticlesSync() inside each function that needs the articles.
// After a create or delete, call writeArticles(articles, callback)
// and send the HTTP response from that callback.
// Do not cache the articles array in a module-level variable.
// req.params.id and req.params.commentId are strings. Compare them with stored ids as numbers.
// Middleware and handlers use (req, res, next). Do not add id as a fourth parameter.

exports.checkId = (req, res, next) => {
  // If the article's comments contain req.params.commentId, call next().
  // Otherwise set status 404 and respond with:
  // {
  //   status: 'fail',
  //   message: 'Invalid comment id',
  // }
};

exports.checkArticleComment = (req, res, next) => {
  // content must be a non-empty string.
  // If it is missing or '', set status 400 and respond with:
  // {
  //   status: 'fail',
  //   message: 'Content is required',
  // }
  // Otherwise call next().
};

exports.getAllArticleComments = (req, res) => {
  // Set status 200.
  // Return the comments of the article with req.params.id.
  // {
  //   status: 'success',
  //   data: {
  //     count: comments count,
  //     comments: comments,
  //   },
  // }
};

exports.getArticleComment = (req, res) => {
  // Set status 200.
  // {
  //   status: 'success',
  //   data: {
  //     comment: requested comment,
  //   },
  // }
};

exports.postArticleComment = (req, res) => {
  // Append a comment to the article and save the list with writeArticles.
  // id is the id of the last comment of this article plus 1.
  // If the article has no comments, id is 0. Do not use the array length as the id.
  // Set status 201.
  // {
  //   status: 'success',
  //   data: { comment: newComment },
  // }
};

exports.deleteArticleComment = (req, res) => {
  // Remove the comment with req.params.commentId and save the list with writeArticles.
  // Set status 200.
  // {
  //   status: 'success',
  //   data: { comment: null },
  // }
};
