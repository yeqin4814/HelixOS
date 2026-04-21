"use client"

import { LandingPage } from "@/components/features/landing/landing-page"
import { useSessionLock } from "@/components/auth/session-lock-context"
import { useRouter } from "next/navigation"
import { useEffect } from "react"

export default function LandingPageRoute() {
    const { isLocked, unlock } = useSessionLock()
    const router = useRouter()

    useEffect(() => {
        if (!isLocked) {
            router.push("/")
        }
    }, [isLocked, router])

    return <LandingPage onUnlock={unlock} />
}
