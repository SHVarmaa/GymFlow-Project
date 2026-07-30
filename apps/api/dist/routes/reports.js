"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const rbac_1 = require("../middleware/rbac");
const reports_controller_1 = require("../controllers/reports.controller");
const router = (0, express_1.Router)();
router.use(auth_1.authenticate);
router.use((0, rbac_1.requireRole)('ORG_ADMIN', 'SUPER_ADMIN'));
router.get('/revenue', reports_controller_1.revenueReport);
router.get('/attendance', reports_controller_1.attendanceReport);
router.get('/members', reports_controller_1.membersReport);
router.get('/subscriptions', reports_controller_1.subscriptionsReport);
exports.default = router;
//# sourceMappingURL=reports.js.map