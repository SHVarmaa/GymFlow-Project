"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const rbac_1 = require("../middleware/rbac");
const users_controller_1 = require("../controllers/users.controller");
const router = (0, express_1.Router)();
router.use(auth_1.authenticate);
router.get('/profile', users_controller_1.getProfile);
router.get('/', users_controller_1.listUsers);
router.post('/', (0, rbac_1.requireRole)('ORG_ADMIN', 'BRANCH_OWNER'), users_controller_1.createUser);
router.get('/:id', users_controller_1.getUser);
router.put('/:id', users_controller_1.updateUser);
router.delete('/:id', (0, rbac_1.requireRole)('ORG_ADMIN', 'SUPER_ADMIN'), users_controller_1.deleteUser);
exports.default = router;
//# sourceMappingURL=users.js.map