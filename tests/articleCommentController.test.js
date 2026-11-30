require('jest-chain');

jest.mock('fs');

const testArticles = [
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
      {
        id: 0,
        content: 'comment 1',
      },
      {
        id: 4,
        content: 'comment 2',
      },
    ],
  },
];

const mockWriteArticles = jest.fn((articles, callback) => {
  if (typeof callback === 'function') callback(null);
});

jest.mock('../dev-data/utils', () => ({
  readArticlesSync() {
    return JSON.parse(JSON.stringify(testArticles));
  },
  writeArticles: (...args) => mockWriteArticles(...args),
}));

const controller = require('../controllers/articleCommentController');
const articleController = require('../controllers/articleController');

const articleById = (id) =>
  testArticles.find((article) => article.id === Number(id));

describe('articleCommentController', () => {
  const mockRequest = () => ({
    params: { id: '2' },
    query: {},
    body: {},
  });
  const mockResponse = () => {
    const res = {};
    res.locals = {};
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockImplementation(() => res);
    return res;
  };

  beforeEach(() => {
    mockWriteArticles.mockClear();
  });

  it('getAllArticleComments sets response status 200 and sets correct json result', async () => {
    const req = mockRequest();
    const res = mockResponse();
    const article = articleById(req.params.id);

    await articleController.checkId(req, res, jest.fn());
    await controller.getAllArticleComments(req, res);

    expect(res.status).toHaveBeenCalledTimes(1).toHaveBeenCalledWith(200);
    expect(res.json)
      .toHaveBeenCalledTimes(1)
      .toHaveBeenCalledWith({
        status: 'success',
        data: {
          count: article.comments.length,
          comments: article.comments,
        },
      });
  });

  it('getArticleComment sets response status 200 and sets correct json result', async () => {
    const req = mockRequest();
    const res = mockResponse();
    req.params.commentId = '4';
    const article = articleById(req.params.id);

    await articleController.checkId(req, res, jest.fn());
    await controller.checkId(req, res, jest.fn());
    await controller.getArticleComment(req, res);

    expect(res.status).toHaveBeenCalledTimes(1).toHaveBeenCalledWith(200);
    expect(res.json)
      .toHaveBeenCalledTimes(1)
      .toHaveBeenCalledWith({
        status: 'success',
        data: {
          comment: article.comments.find((comment) => comment.id === 4),
        },
      });
  });

  it('postArticleComment sets response status 201 and saves the next comment id', async () => {
    const req = mockRequest();
    const res = mockResponse();
    const newComment = {
      id: 5,
      content: 'New comment',
    };
    req.body = { content: newComment.content };

    await articleController.checkId(req, res, jest.fn());
    await controller.checkArticleComment(req, res, jest.fn());
    await controller.postArticleComment(req, res);

    expect(res.status).toHaveBeenCalledTimes(1).toHaveBeenCalledWith(201);
    expect(res.json)
      .toHaveBeenCalledTimes(1)
      .toHaveBeenCalledWith({
        status: 'success',
        data: {
          comment: newComment,
        },
      });
    expect(mockWriteArticles).toHaveBeenCalledTimes(1);
    const savedArticle = mockWriteArticles.mock.calls[0][0].find(
      (article) => article.id === 2
    );
    expect(savedArticle.comments).toEqual([
      ...articleById(2).comments,
      newComment,
    ]);
  });

  it('deleteArticleComment sets response status 200 and saves the remaining comments', async () => {
    const req = mockRequest();
    const res = mockResponse();
    req.params.commentId = '4';

    await articleController.checkId(req, res, jest.fn());
    await controller.checkId(req, res, jest.fn());
    await controller.deleteArticleComment(req, res);

    expect(res.status).toHaveBeenCalledTimes(1).toHaveBeenCalledWith(200);
    expect(res.json)
      .toHaveBeenCalledTimes(1)
      .toHaveBeenCalledWith({
        status: 'success',
        data: {
          comment: null,
        },
      });
    expect(mockWriteArticles).toHaveBeenCalledTimes(1);
    const savedArticle = mockWriteArticles.mock.calls[0][0].find(
      (article) => article.id === 2
    );
    expect(savedArticle.comments).toEqual([articleById(2).comments[0]]);
  });

  it('checkId sets response status 404 when the comment id is unknown', async () => {
    const req = mockRequest();
    const res = mockResponse();
    req.params.commentId = '99';
    const expected = {
      status: 'fail',
      message: 'Invalid comment id',
    };

    await articleController.checkId(req, res, jest.fn());
    await controller.checkId(req, res, jest.fn());

    expect(res.status).toHaveBeenCalledTimes(1).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledTimes(1).toHaveBeenCalledWith(expected);
  });

  it('checkId calls the next middleware when the comment id exists', async () => {
    const req = mockRequest();
    const res = mockResponse();
    req.params.commentId = '4';
    const next = jest.fn();

    await controller.checkId(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(res.status).not.toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
  });

  it('checkArticleComment sets response status 400 when content is missing', async () => {
    const req = mockRequest();
    const res = mockResponse();
    req.body = {};
    const expected = {
      status: 'fail',
      message: 'Content is required',
    };

    await articleController.checkId(req, res, jest.fn());
    await controller.checkArticleComment(req, res, jest.fn());

    expect(res.status).toHaveBeenCalledTimes(1).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledTimes(1).toHaveBeenCalledWith(expected);
  });

  it('checkArticleComment sets response status 400 when content is an empty string', async () => {
    const req = mockRequest();
    const res = mockResponse();
    req.body = { content: '' };

    await controller.checkArticleComment(req, res, jest.fn());

    expect(res.status).toHaveBeenCalledTimes(1).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledTimes(1).toHaveBeenCalledWith({
      status: 'fail',
      message: 'Content is required',
    });
  });

  it('checkArticleComment calls next middleware if comment is correct', async () => {
    const req = mockRequest();
    const res = mockResponse();
    req.body = {
      content: 'New comment',
    };
    const nextSpy = jest.fn();

    await articleController.checkId(req, res, jest.fn());
    await controller.checkArticleComment(req, res, nextSpy);

    expect(nextSpy).toHaveBeenCalledTimes(1);
    expect(res.status).not.toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
  });
});
