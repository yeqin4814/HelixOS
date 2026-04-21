// ---- Compatibility helpers (drop after full migration) ----
function resolveRole(isBusinessUser, isOperationsLead, isScientist = false, isMedTechUser = false) {
    if (isMedTechUser)
        return "medtech_user";
    if (isScientist)
        return "scientist";
    if (isBusinessUser)
        return "business_user";
    if (isOperationsLead)
        return "operations_lead";
    return "admin";
}
function isVisibleFor(item, role, showOperationsForAdmin) {
    // Explicit allowlist takes priority
    if (item.visibleTo && item.visibleTo.length > 0) {
        if (item.visibleTo.includes(role))
            return true;
        // Admin can optionally see operations items
        if (role === "admin" && showOperationsForAdmin && item.visibleTo.includes("operations_lead"))
            return true;
        return false;
    }
    // Explicit denylist
    if (item.hiddenFrom && item.hiddenFrom.length > 0) {
        if (item.hiddenFrom.includes(role))
            return false;
    }
    return true;
}
/**
 * filterNavigation — pure function that returns only the items
 * visible for the resolved role, sorted by that role's sortOrder.
 */
export function filterNavigation(items, isBusinessUser, isOperationsLead = false, showOperationsForAdmin = false, isScientist = false, isMedTechUser = false) {
    const role = resolveRole(isBusinessUser, isOperationsLead, isScientist, isMedTechUser);
    const filtered = items.filter(item => isVisibleFor(item, role, showOperationsForAdmin));
    // Sort by role-specific order (defaults to 99 = end)
    const sorted = filtered.sort((a, b) => {
        var _a, _b, _c, _d;
        const orderA = (_b = (_a = a.sortOrder) === null || _a === void 0 ? void 0 : _a[role]) !== null && _b !== void 0 ? _b : 99;
        const orderB = (_d = (_c = b.sortOrder) === null || _c === void 0 ? void 0 : _c[role]) !== null && _d !== void 0 ? _d : 99;
        return orderA - orderB;
    });
    // Resolve section based on role overrides
    return sorted.map(item => {
        var _a;
        return (Object.assign(Object.assign({}, item), { section: ((_a = item.sectionOverrides) === null || _a === void 0 ? void 0 : _a[role]) || item.section }));
    });
}
//# sourceMappingURL=sidebar-logic.js.map