const express = require('express');
const { protect: middlewareAuth } = require('../middleware/auth');
const experiencePostController = require('../controllers/experiencePostController');
const { uploadMedia } = require('../config/cloudinary');

const router = express.Router();

router.post('/', middlewareAuth, uploadMedia.array('photos', 10), experiencePostController.createExperiencePost);
router.get('/', experiencePostController.getExperiencePosts);
router.get('/:id', experiencePostController.getExperiencePost);
router.delete('/:id', experiencePostController.deleteExperiencePost);
router.post('/:id/like', experiencePostController.likeExperiencePost);
router.post('/:id/comment', experiencePostController.addComment);
router.delete('/:id/comment/:commentId', experiencePostController.deleteComment);

module.exports = router;
