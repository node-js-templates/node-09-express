const express = require('express');

const app = express();

app.use(express.json());

// Mount the article router at /api/v1/articles.
// Mount the comment router from the article router, not from here.

module.exports = app;
