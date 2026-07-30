"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const progress_controller_1 = require("../controllers/progress.controller");
const router = (0, express_1.Router)();
router.use(auth_1.authenticate);
router.post('/logs', progress_controller_1.createLog);
router.get('/logs', progress_controller_1.listLogs);
router.post('/photos', progress_controller_1.createPhoto);
router.get('/photos', progress_controller_1.listPhotos);
router.get('/stats', progress_controller_1.getStats);
exports.default = router;
//# sourceMappingURL=progress.js.map