"use client"
import ReactFlow, { Background, Controls } from 'reactflow';
import 'reactflow/dist/style.css';

const initialNodes = [
    { id: '1', position: { x: 0, y: 0 }, data: { label: 'Patient_EMR_Source' }, type: 'input' },
    { id: '2', position: { x: 0, y: 100 }, data: { label: 'Oncology_Gold_Standard' } },
];
const initialEdges = [{ id: 'e1-2', source: '1', target: '2', animated: true }];

export function LineageDAG() {
    return (
        <div className="h-full w-full bg-slate-50 rounded-xl border border-slate-200 shadow-inner overflow-hidden">
            <ReactFlow nodes={initialNodes} edges={initialEdges} fitView>
                <Background />
                <Controls />
            </ReactFlow>
        </div>
    );
}
