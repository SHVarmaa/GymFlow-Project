"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const rbac_1 = require("../middleware/rbac");
const subscription_controller_1 = require("../controllers/subscription.controller");
const router = (0, express_1.Router)();
router.use(auth_1.authenticate);
router.get('/plans', subscription_controller_1.listPlans);
router.post('/plans', (0, rbac_1.requireRole)('ORG_ADMIN', 'BRANCH_OWNER', 'SUPER_ADMIN'), subscription_controller_1.createPlan);
router.put('/plans/:id', (0, rbac_1.requireRole)('ORG_ADMIN', 'BRANCH_OWNER', 'SUPER_ADMIN'), subscription_controller_1.updatePlan);
router.delete('/plans/:id', (0, rbac_1.requireRole)('ORG_ADMIN', 'SUPER_ADMIN'), subscription_controller_1.deletePlan);
router.get('/expiring-soon', (0, rbac_1.requireRole)('BRANCH_OWNER', 'ORG_ADMIN', 'SUPER_ADMIN'), subscription_controller_1.getExpiringSoon);
router.get('/member/:memberId/active', subscription_controller_1.getMemberActiveSubscription);
router.post('/member/:memberId/subscribe', (0, rbac_1.requireRole)('BRANCH_OWNER', 'ORG_ADMIN', 'SUPER_ADMIN'), subscription_controller_1.subscribeMember);
router.put('/:id/status', (0, rbac_1.requireRole)('BRANCH_OWNER', 'ORG_ADMIN', 'SUPER_ADMIN'), subscription_controller_1.updateSubscriptionStatus);
exports.default = router;
//# sourceMappingURL=subscriptions.js.map