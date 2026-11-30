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
      { id: 0, content: 'comment 1' },
      { id: 4, content: 'comment 2' },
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

const controller = require('../controllers/articleController');

const articleById = (id) =>
  testArticles.find((article) => article.id === Number(id));

describe('articleController', () => {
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

  it('deleteArticle sets response status 200 and saves the remaining articles', async () => {
    const req = mockRequest();
    const res = mockResponse();

    await controller.checkId(req, res, jest.fn());
    await controller.deleteArticle(req, res);

    expect(res.status).toHaveBeenCalledTimes(1).toHaveBeenCalledWith(200);
    expect(res.json)
      .toHaveBeenCalledTimes(1)
      .toHaveBeenCalledWith({
        status: 'success',
        data: {
          article: null,
        },
      });
    expect(mockWriteArticles).toHaveBeenCalledTimes(1);
    expect(mockWriteArticles.mock.calls[0][0]).toEqual([testArticles[0]]);
  });

  it('patchArticle overwrites only the provided properties and saves the list', async () => {
    const req = mockRequest();
    const res = mockResponse();

    req.body = {
      description: 'article description here',
    };
    await controller.checkId(req, res, jest.fn());
    await controller.patchArticle(req, res);

    const updatedArticle = {
      ...articleById(2),
      description: 'article description here',
    };
    expect(res.status).toHaveBeenCalledTimes(1).toHaveBeenCalledWith(200);
    expect(res.json)
      .toHaveBeenCalledTimes(1)
      .toHaveBeenCalledWith({
        status: 'success',
        data: {
          article: updatedArticle,
        },
      });
    expect(mockWriteArticles).toHaveBeenCalledTimes(1);
    expect(mockWriteArticles.mock.calls[0][0]).toEqual([
      testArticles[0],
      updatedArticle,
    ]);
  });

  it('postArticle sets response status 201 and saves an article with the next id', async () => {
    const req = mockRequest();
    const res = mockResponse();
    const newArticle = {
      id: 3,
      title: 'New article',
      description: 'article description here',
      comments: [],
    };
    req.body = {
      title: newArticle.title,
      description: newArticle.description,
    };

    await controller.postArticle(req, res);

    expect(res.status).toHaveBeenCalledTimes(1).toHaveBeenCalledWith(201);
    expect(res.json)
      .toHaveBeenCalledTimes(1)
      .toHaveBeenCalledWith({
        status: 'success',
        data: {
          article: newArticle,
        },
      });
    expect(mockWriteArticles).toHaveBeenCalledTimes(1);
    expect(mockWriteArticles.mock.calls[0][0]).toEqual([
      ...testArticles,
      newArticle,
    ]);
  });

  it('getArticle sets response status 200 and sets correct json result', async () => {
    const req = mockRequest();
    const res = mockResponse();

    await controller.checkId(req, res, jest.fn());
    await controller.getArticle(req, res);

    expect(res.status).toHaveBeenCalledTimes(1).toHaveBeenCalledWith(200);
    expect(res.json)
      .toHaveBeenCalledTimes(1)
      .toHaveBeenCalledWith({
        status: 'success',
        data: {
          article: articleById(req.params.id),
        },
      });
    expect(mockWriteArticles).not.toHaveBeenCalled();
  });

  it('getAllArticles sets response status 200 and sets correct json result', async () => {
    const req = mockRequest();
    const res = mockResponse();

    await controller.getAllArticles(req, res);

    expect(res.status).toHaveBeenCalledTimes(1).toHaveBeenCalledWith(200);
    expect(res.json)
      .toHaveBeenCalledTimes(1)
      .toHaveBeenCalledWith({
        status: 'success',
        data: {
          count: testArticles.length,
          articles: testArticles,
        },
      });
  });

  it('getAllArticles with a title query matches case-insensitively', async () => {
    const req = mockRequest();
    const res = mockResponse();
    req.query = { title: 'mou' };

    await controller.getAllArticles(req, res);

    expect(res.status).toHaveBeenCalledTimes(1).toHaveBeenCalledWith(200);
    expect(res.json)
      .toHaveBeenCalledTimes(1)
      .toHaveBeenCalledWith({
        status: 'success',
        data: {
          count: 1,
          articles: [articleById(2)],
        },
      });
  });

  it('checkId sets response status 404 when the article id is unknown', async () => {
    const req = mockRequest();
    const res = mockResponse();

    req.params.id = '999';
    await controller.checkId(req, res, jest.fn());

    expect(res.status).toHaveBeenCalledTimes(1).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledTimes(1).toHaveBeenCalledWith({
      status: 'fail',
      message: 'Invalid article id',
    });
  });

  it('checkId calls the next middleware when the article id exists', async () => {
    const req = mockRequest();
    const res = mockResponse();
    const next = jest.fn();

    await controller.checkId(req, res, next);

    expect(res.status).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalledTimes(1);
  });

  it('checkArticle sets response status 400 when title is missing', async () => {
    const req = mockRequest();
    const res = mockResponse();

    req.body = {
      description: 'article description here',
    };

    await controller.checkArticle(req, res, jest.fn());

    expect(res.status).toHaveBeenCalledTimes(1).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledTimes(1).toHaveBeenCalledWith({
      status: 'fail',
      message: 'Title is required',
    });
  });

  it('checkArticle sets response status 400 when title is an empty string', async () => {
    const req = mockRequest();
    const res = mockResponse();
    req.body = {
      title: '',
      description: 'article description here',
    };

    await controller.checkArticle(req, res, jest.fn());

    expect(res.status).toHaveBeenCalledTimes(1).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledTimes(1).toHaveBeenCalledWith({
      status: 'fail',
      message: 'Title is required',
    });
  });

  it('checkArticle calls the next middleware when the title is present', async () => {
    const req = mockRequest();
    const res = mockResponse();
    const next = jest.fn();
    req.body = {
      title: 'New article',
      description: 'article description here',
    };

    await controller.checkArticle(req, res, next);

    expect(res.status).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalledTimes(1);
  });
});
