jest.mock('fs');

const seed = [
  {
    id: 0,
    title: 'The Coastal Explorer',
    description: 'Discover stunning coastal landscapes on a hiking adventure',
    comments: [],
  },
  {
    id: 2,
    title: 'The Mountain Trekker',
    description:
      'Experience the rugged beauty of the Rocky Mountains on an unforgettable hike',
    comments: [
      { id: 0, content: 'comment 1' },
      { id: 4, content: 'comment 2' },
    ],
  },
];

const mockDb = {
  articles: JSON.parse(JSON.stringify(seed)),
};

jest.mock('../dev-data/utils', () => ({
  readArticlesSync() {
    return JSON.parse(JSON.stringify(mockDb.articles));
  },
  writeArticles(articles, callback) {
    mockDb.articles = JSON.parse(JSON.stringify(articles));
    if (typeof callback === 'function') callback(null);
  },
}));

const request = require('supertest');
const app = require('../app');

describe('articles API', () => {
  beforeEach(() => {
    mockDb.articles = JSON.parse(JSON.stringify(seed));
  });

  it('reads an article by its id and filters titles regardless of case', async () => {
    const article = await request(app)
      .get('/api/v1/articles/2')
      .expect('Content-Type', /json/)
      .expect(200);

    expect(article.body).toEqual({
      status: 'success',
      data: { article: seed[1] },
    });

    const filtered = await request(app)
      .get('/api/v1/articles')
      .query({ title: 'mou' })
      .expect(200);

    expect(filtered.body).toEqual({
      status: 'success',
      data: {
        count: 1,
        articles: [seed[1]],
      },
    });
  });

  it('creates an article and a comment, then reads the saved comment back', async () => {
    const created = await request(app)
      .post('/api/v1/articles')
      .send({ title: 'New article', description: 'A description' })
      .expect(201);

    expect(created.body).toEqual({
      status: 'success',
      data: {
        article: {
          id: 3,
          title: 'New article',
          description: 'A description',
          comments: [],
        },
      },
    });
    expect(mockDb.articles.map((article) => article.id)).toEqual([0, 2, 3]);

    const comment = await request(app)
      .post('/api/v1/articles/3/comments')
      .send({ content: 'First comment' })
      .expect(201);

    expect(comment.body).toEqual({
      status: 'success',
      data: {
        comment: { id: 0, content: 'First comment' },
      },
    });

    const comments = await request(app)
      .get('/api/v1/articles/3/comments')
      .expect(200);

    expect(comments.body).toEqual({
      status: 'success',
      data: {
        count: 1,
        comments: [{ id: 0, content: 'First comment' }],
      },
    });
  });

  it('rejects an empty title and an empty comment', async () => {
    const articleResponse = await request(app)
      .post('/api/v1/articles')
      .send({ title: '', description: 'A description' })
      .expect(400);

    expect(articleResponse.body).toEqual({
      status: 'fail',
      message: 'Title is required',
    });
    expect(mockDb.articles).toEqual(seed);

    const commentResponse = await request(app)
      .post('/api/v1/articles/2/comments')
      .send({ content: '' })
      .expect(400);

    expect(commentResponse.body).toEqual({
      status: 'fail',
      message: 'Content is required',
    });
    expect(mockDb.articles).toEqual(seed);
  });

  it('returns 404 when a comment route uses an unknown article id', async () => {
    const response = await request(app)
      .get('/api/v1/articles/999/comments')
      .expect('Content-Type', /json/)
      .expect(404);

    expect(response.body).toEqual({
      status: 'fail',
      message: 'Invalid article id',
    });
  });
});
