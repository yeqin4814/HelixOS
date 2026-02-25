"use client"

import { useState, useEffect } from "react"

export type DeviceType = "mobile" | "tablet" | "desktop"
export type BrowserType = "chrome" | "safari" | "firefox" | "edge" | "other"
export type OSType = "ios" | "android" | "windows" | "mac" | "linux" | "other"

interface DeviceInfo {
    deviceType: DeviceType
    browser: BrowserType
    os: OSType
    isTouch: boolean
    isRetina: boolean
    width: number
    height: number
}

export function useDevice() {
    const [deviceInfo, setDeviceInfo] = useState<DeviceInfo>({
        deviceType: "desktop",
        browser: "other",
        os: "other",
        isTouch: false,
        isRetina: false,
        width: 0,
        height: 0
    })

    useEffect(() => {
        const handleResize = () => {
            const ua = navigator.userAgent.toLowerCase()
            const width = window.innerWidth

            // Device Type Detection
            let deviceType: DeviceType = "desktop"
            if (width < 768) {
                deviceType = "mobile"
            } else if (width >= 768 && width < 1280) {
                deviceType = "tablet"
            }

            // Browser Detection
            let browser: BrowserType = "other"
            if (ua.includes("edg/")) browser = "edge"
            else if (ua.includes("chrome") && !ua.includes("edg/")) browser = "chrome"
            else if (ua.includes("safari") && !ua.includes("chrome")) browser = "safari"
            else if (ua.includes("firefox")) browser = "firefox"

            // OS Detection
            let os: OSType = "other"
            if (ua.includes("iphone") || ua.includes("ipad")) os = "ios"
            else if (ua.includes("android")) os = "android"
            else if (ua.includes("win")) os = "windows"
            else if (ua.includes("mac")) os = "mac"
            else if (ua.includes("linux")) os = "linux"

            setDeviceInfo({
                deviceType,
                browser,
                os,
                isTouch: "ontouchstart" in window || navigator.maxTouchPoints > 0,
                isRetina: window.devicePixelRatio > 1,
                width: window.innerWidth,
                height: window.innerHeight
            })
        }

        handleResize()
        window.addEventListener("resize", handleResize)
        return () => window.removeEventListener("resize", handleResize)
    }, [])

    return deviceInfo
}
