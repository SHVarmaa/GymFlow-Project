"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = __importDefault(require("./auth"));
const users_1 = __importDefault(require("./users"));
const attendance_1 = __importDefault(require("./attendance"));
const workout_1 = __importDefault(require("./workout"));
const progress_1 = __importDefault(require("./progress"));
const subscriptions_1 = __importDefault(require("./subscriptions"));
const payments_1 = __importDefault(require("./payments"));
const community_1 = __importDefault(require("./community"));
const notifications_1 = __importDefault(require("./notifications"));
const reports_1 = __importDefault(require("./reports"));
const router = (0, express_1.Router)();
router.use('/auth', auth_1.default);
router.use('/users', users_1.default);
router.use('/attendance', attendance_1.default);
router.use('/workouts', workout_1.default);
router.use('/progress', progress_1.default);
router.use('/subscriptions', subscriptions_1.default);
router.use('/payments', payments_1.default);
router.use('/community', community_1.default);
router.use('/notifications', notifications_1.default);
router.use('/reports', reports_1.default);
exports.default = router;
//# sourceMappingURL=index.js.map