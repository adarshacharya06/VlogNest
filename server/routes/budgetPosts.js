const express = require('express');
const { protect: middlewareAuth } = require('../middleware/auth');
const budgetPostController = require('../controllers/budgetPostController');

const router = express.Router();

router.post('/', middlewareAuth, budgetPostController.createBudgetPost);
router.get('/', budgetPostController.getBudgetPosts);
router.get('/:id', budgetPostController.getBudgetPost);
router.delete('/:id', budgetPostController.deleteBudgetPost);
router.post('/:id/like', budgetPostController.likeBudgetPost);
router.post('/:id/comment', budgetPostController.addComment);
router.delete('/:id/comment/:commentId', budgetPostController.deleteComment);

module.exports = router;
