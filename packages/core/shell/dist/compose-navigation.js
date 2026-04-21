export function composeNavigation(modules, currentPersona) {
    return modules
        .flatMap(m => m.navigation)
        .filter(item => item.personas.includes(currentPersona))
        .sort((a, b) => { var _a, _b; return ((_a = a.sortOrder) !== null && _a !== void 0 ? _a : 99) - ((_b = b.sortOrder) !== null && _b !== void 0 ? _b : 99); });
}
//# sourceMappingURL=compose-navigation.js.map