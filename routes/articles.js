const express = require('express');
const router = express.Router();
const {
  getAllArticles,
  getArticleById,
  createArticle,
  updateArticle,
  deleteArticle,
  getArticlesByCategory,
} = require('../controllers/articleController');

// Article routes
router.get('/', getAllArticles);
router.post('/', createArticle);
router.get('/category/:category', getArticlesByCategory);
router.get('/:id', getArticleById);
router.put('/:id', updateArticle);
router.delete('/:id', deleteArticle);

module.exports = router;
