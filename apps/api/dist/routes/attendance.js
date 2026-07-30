"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const rbac_1 = require("../middleware/rbac");
const attendance_controller_1 = require("../controllers/attendance.controller");
const router = (0, express_1.Router)();
router.use(auth_1.authenticate);
router.post('/check-in', attendance_controller_1.checkIn);
router.post('/check-out', attendance_controller_1.checkOut);
router.get('/today', (0, rbac_1.requireRole)('TRAINER', 'BRANCH_OWNER', 'ORG_ADMIN', 'SUPER_ADMIN'), attendance_controller_1.getToday);
router.get('/stats', (0, rbac_1.requireRole)('BRANCH_OWNER', 'ORG_ADMIN', 'SUPER_ADMIN'), attendance_controller_1.getStats);
router.get('/member/:id', attendance_controller_1.getMemberHistory);
exports.default = router;
//# sourceMappingURL=attendance.js.map