import { AssetDetailClient } from "./asset-detail-client"

interface PageProps {
    params: Promise<{ id: string }>
}

export default async function AssetDetailPage({ params }: PageProps) {
    const { id } = await params
    return <AssetDetailClient id={id} />
}
