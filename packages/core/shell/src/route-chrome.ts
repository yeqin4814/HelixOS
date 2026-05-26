export interface RouteChrome {
    currentSection: string
    currentModule: string | null
}

interface RouteChromeRule extends RouteChrome {
    prefixes: string[]
}

const routeChromeRules: RouteChromeRule[] = [
    {
        prefixes: ["/evidence-center"],
        currentSection: "Workspace",
        currentModule: "Evidence Center",
    },
    {
        prefixes: ["/protocol-engine"],
        currentSection: "Workspace",
        currentModule: "Protocol Engine",
    },
    {
        prefixes: ["/quality"],
        currentSection: "Workspace",
        currentModule: "Quality Center",
    },
    {
        prefixes: ["/easl-center"],
        currentSection: "Workspace",
        currentModule: "EASL Center",
    },
    {
        prefixes: ["/command-center"],
        currentSection: "Discover",
        currentModule: "Governance",
    },
    {
        prefixes: ["/insights"],
        currentSection: "Workspace",
        currentModule: "Insights Center",
    },
]

const discoverPrefixes = [
    "/marketplace",
    "/agentic-marketplace",
    "/research-notebook",
    "/notebook",
    "/ai-model-registry",
    "/ai/registry",
    "/home",
    "/landing",
]

function matchesPrefix(pathname: string, prefix: string) {
    return pathname === prefix || pathname.startsWith(prefix + "/")
}

export function resolveRouteChrome(pathname: string): RouteChrome {
    const matchedRule = routeChromeRules.find((rule) =>
        rule.prefixes.some((prefix) => matchesPrefix(pathname, prefix))
    )

    if (matchedRule) {
        return {
            currentSection: matchedRule.currentSection,
            currentModule: matchedRule.currentModule,
        }
    }

    const isDiscover = discoverPrefixes.some((prefix) => matchesPrefix(pathname, prefix))

    return {
        currentSection: isDiscover ? "Discover" : "Workspace",
        currentModule: null,
    }
}