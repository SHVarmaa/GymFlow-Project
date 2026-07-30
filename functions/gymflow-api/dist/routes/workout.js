"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const rbac_1 = require("../middleware/rbac");
const workout_controller_1 = require("../controllers/workout.controller");
const router = (0, express_1.Router)();
router.use(auth_1.authenticate);
router.get('/exercises', workout_controller_1.listExercises);
router.post('/exercises', (0, rbac_1.requireRole)('TRAINER', 'BRANCH_OWNER', 'ORG_ADMIN', 'SUPER_ADMIN'), workout_controller_1.createExercise);
router.get('/templates', workout_controller_1.listTemplates);
router.post('/templates', (0, rbac_1.requireRole)('TRAINER', 'BRANCH_OWNER', 'ORG_ADMIN', 'SUPER_ADMIN'), workout_controller_1.createTemplate);
router.put('/templates/:id', (0, rbac_1.requireRole)('TRAINER', 'BRANCH_OWNER', 'ORG_ADMIN', 'SUPER_ADMIN'), workout_controller_1.updateTemplate);
router.delete('/templates/:id', (0, rbac_1.requireRole)('TRAINER', 'BRANCH_OWNER', 'ORG_ADMIN', 'SUPER_ADMIN'), workout_controller_1.deleteTemplate);
router.post('/sessions/start', workout_controller_1.startSession);
router.get('/sessions', workout_controller_1.listSessions);
router.put('/sessions/:id/complete', workout_controller_1.completeSession);
exports.default = router;
//# sourceMappingURL=workout.js.map