"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const community_controller_1 = require("../controllers/community.controller");
const router = (0, express_1.Router)();
router.use(auth_1.authenticate);
router.get('/posts', community_controller_1.listPosts);
router.post('/posts', community_controller_1.createPost);
router.delete('/posts/:id', community_controller_1.deletePost);
router.post('/posts/:id/like', community_controller_1.likePost);
router.delete('/posts/:id/like', community_controller_1.unlikePost);
router.post('/posts/:id/comments', community_controller_1.createComment);
router.get('/posts/:id/comments', community_controller_1.listComments);
exports.default = router;
//# sourceMappingURL=community.js.map