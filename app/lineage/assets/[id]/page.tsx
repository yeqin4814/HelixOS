import { NodeInspectorClient } from "./node-inspector-client"

interface PageProps {
    params: Promise<{ id: string }>
}

export default async function NodeInspectorPage({ params }: PageProps) {
    const { id } = await params
    return <NodeInspectorClient id={id} />
}
