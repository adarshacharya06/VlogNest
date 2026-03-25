const express = require('express');
const { protect: middlewareAuth } = require('../middleware/auth');
const collabPostController = require('../controllers/collabPostController');

const router = express.Router();

router.post('/', middlewareAuth, collabPostController.createCollabPost);
router.get('/', collabPostController.getCollabPosts);
router.get('/:id', collabPostController.getCollabPost);
router.post('/:id/apply', collabPostController.applyCollab);
router.delete('/:id', collabPostController.deleteCollabPost);
router.post('/:id/like', collabPostController.likeCollabPost);
router.post('/:id/comment', collabPostController.addComment);
router.delete('/:id/comment/:commentId', collabPostController.deleteComment);

module.exports = router;
