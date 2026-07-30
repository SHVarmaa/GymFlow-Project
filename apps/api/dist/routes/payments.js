"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const rbac_1 = require("../middleware/rbac");
const payment_controller_1 = require("../controllers/payment.controller");
const router = (0, express_1.Router)();
router.use(auth_1.authenticate);
router.use((0, rbac_1.requireRole)('BRANCH_OWNER', 'ORG_ADMIN', 'SUPER_ADMIN'));
router.get('/stats', payment_controller_1.getPaymentStats);
router.get('/', payment_controller_1.listPayments);
router.post('/', payment_controller_1.createPayment);
router.put('/:id/status', payment_controller_1.updatePaymentStatus);
exports.default = router;
//# sourceMappingURL=payments.js.map