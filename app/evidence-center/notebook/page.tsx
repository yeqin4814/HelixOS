"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

export default function EvidenceCenterNotebookRedirect() {
    const router = useRouter()
    useEffect(() => {
        router.replace("/notebook")
    }, [router])
    return null
}
