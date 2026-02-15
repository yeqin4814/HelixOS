export interface DataProduct {
    id: string
    title: string
    domain: string
    description: string
    tier: "Platinum" | "Gold" | "Silver"
    useCases: string[]
    sourceCount: number
    certified: boolean
    accessStatus: "Granted" | "Requested" | "None"
    requestDate?: string
}
