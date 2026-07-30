"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireRole = requireRole;
exports.requireBranchAccess = requireBranchAccess;
function requireRole(...roles) {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            res.status(403).json({ success: false, error: 'Insufficient permissions' });
            return;
        }
        next();
    };
}
function requireBranchAccess() {
    return (req, res, next) => {
        const { role, branchId } = req.user;
        if (role === 'SUPER_ADMIN' || role === 'ORG_ADMIN') {
            next();
            return;
        }
        const requestedBranchId = req.params['branchId'] ??
            req.query['branchId'] ??
            req.body?.branchId;
        if (!requestedBranchId || requestedBranchId !== branchId) {
            res.status(403).json({ success: false, error: 'Branch access denied' });
            return;
        }
        next();
    };
}
//# sourceMappingURL=rbac.js.map