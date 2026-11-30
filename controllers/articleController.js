// Students call these inside the handlers below.
// eslint-disable-next-line no-unused-vars
const { readArticlesSync, writeArticles } = require('../dev-data/utils');

// Call readArticlesSync() inside each function that needs the articles.
// After a create, update, or delete, call writeArticles(articles, callback)
// and send the HTTP response from that callback.
// Do not cache the articles array in a module-level variable.
// req.params.id is a string. Compare it with article.id as a number.
// Middleware and handlers use (req, res, next). Do not add id as a fourth parameter.

exports.checkId = (req, res, next) => {
  // If an article with req.params.id exists, call next().
  // Otherwise set status 404 and respond with:
  // {
  //   status: 'fail',
  //   message: 'Invalid article id',
  // }
};

exports.checkArticle = (req, res, next) => {
  // title must be a non-empty string.
  // If it is missing or '', set status 400 and respond with:
  // {
  //   status: 'fail',
  //   message: 'Title is required',
  // }
  // Otherwise call next().
};

exports.getAllArticles = (req, res) => {
  // Set status 200.
  // If req.query.title is present, keep articles whose title contains that
  // value, case insensitive.
  // {
  //   status: 'success',
  //   data: {
  //     count: articles count,
  //     articles: matching articles,
  //   },
  // }
};

exports.getArticle = (req, res) => {
  // Set status 200.
  // {
  //   status: 'success',
  //   data: {
  //     article: found article,
  //   },
  // }
};

exports.postArticle = (req, res) => {
  // Append a new article and save it with writeArticles.
  // id is the id of the last article in the list plus 1.
  // If the list is empty, id is 0. Do not use the array length as the id.
  // If the body has no comments array, set comments to [].
  // Set status 201.
  // {
  //   status: 'success',
  //   data: { article: new article },
  // }
};

exports.patchArticle = (req, res) => {
  // Overwrite only the properties present in the body.
  // Leave id, comments, and any other omitted properties as they are.
  // Save the list with writeArticles.
  // Set status 200.
  // {
  //   status: 'success',
  //   data: { article: updated article },
  // }
};

exports.deleteArticle = (req, res) => {
  // Remove the article and save the list with writeArticles.
  // Set status 200.
  // {
  //   status: 'success',
  //   data: { article: null },
  // }
};
