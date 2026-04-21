"use client"

import { Button } from "@/components/atomic/button"
import { MailCheck } from "lucide-react"
import { format } from "date-fns"

interface Request {
    id: string
    name: string
    email: string
    timestamp: string | Date
    status: string
}

interface EmailDigestButtonProps {
    requests: Request[]
}

export function EmailDigestButton({ requests }: EmailDigestButtonProps) {
    const handleSendEmail = () => {
        const today = new Date().toLocaleDateString()
        const recipient = "qin.ye@zs.com"
        const subject = `Helix OS Daily Access Requests - ${today}`
        
        let body = `Helix OS Daily Access Requests Report (${today})\n`
        body += `-------------------------------------------\n\n`
        
        if (requests.length === 0) {
            body += "No requests found for today."
        } else {
            requests.forEach((req, index) => {
                const dateStr = format(new Date(req.timestamp), 'MMM dd, yyyy HH:mm')
                body += `${index + 1}. ${req.name} (${req.email})\n`
                body += `   Requested at: ${dateStr}\n`
                body += `   Status: ${req.status.toUpperCase()}\n\n`
            })
        }
        
        body += `-------------------------------------------\n`
        body += `Sent from Helix OS Admin Hub.`

        const mailtoUrl = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
        window.location.href = mailtoUrl
    }

    return (
        <Button 
            onClick={handleSendEmail}
            className="bg-cyan-600 hover:bg-cyan-700 text-white gap-2 shadow-lg shadow-cyan-500/20"
        >
            <MailCheck className="h-4 w-4" />
            Send Daily Digest
        </Button>
    )
}
