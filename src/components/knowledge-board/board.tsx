"use client"

import { useState, useCallback } from 'react';
import { ReactFlow, applyNodeChanges, applyEdgeChanges, addEdge, ColorMode, Background, Controls, BackgroundVariant } from '@xyflow/react';
import { useTheme } from 'next-themes';

import '@xyflow/react/dist/style.css';
import { useMounted } from '@/hooks/use-mounted';
import { QuestionNode } from './custom-nodes/question-node';
import { XNode } from './custom-nodes/x-node';

const initialNodes = [
    { id: 'n1', position: { x: 0, y: 0 }, data: { label: 'Node 1' }, type: 'question' },
    { id: 'n2', position: { x: 0, y: 100 }, data: { label: 'Node 2' }, type: 'question' },
    { id: 'n3', position: { x: 0, y: 200 }, data: { label: 'Node 3' }, type: 'x' },
];
const initialEdges = [{ id: 'n1-n2', source: 'n1', target: 'n2' }];


const nodeTypes = {
    question: QuestionNode,
    x: XNode,
  };

export default function Board() {
    const { theme } = useTheme();
    const mounted = useMounted();
    const [nodes, setNodes] = useState(initialNodes);
    const [edges, setEdges] = useState(initialEdges);

    const onNodesChange = useCallback(
        (changes) => setNodes((nodesSnapshot) => applyNodeChanges(changes, nodesSnapshot)),
        [],
    );
    const onEdgesChange = useCallback(
        (changes) => setEdges((edgesSnapshot) => applyEdgeChanges(changes, edgesSnapshot)),
        [],
    );
    const onConnect = useCallback(
        (params) => setEdges((edgesSnapshot) => addEdge(params, edgesSnapshot)),
        [],
    );

    // Don't render until after hydration to prevent mismatch
    if (!mounted) {
        return (
            <div style={{ width: '100vw', height: '100vh' }}>
                <div style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    height: '100%',
                    fontSize: '18px',
                    color: '#666'
                }}>
                    Loading...
                </div>
            </div>
        );
    }

    return (
        <div style={{ width: '100vw', height: '100vh' }}>
            <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onConnect={onConnect}
                colorMode={theme as ColorMode}
                deleteKeyCode={["Backspace", "Delete"]}
                fitView
                nodeTypes={nodeTypes}
                zoomOnDoubleClick={false}
                minZoom={0.1}
                maxZoom={2}
                preventScrolling={false}
            >
                <Controls />
                <Background variant={BackgroundVariant.Dots}
                    gap={7}
                    size={1}
                    color="#94a3b8"
                    style={{ opacity: 0.4 }} />
            </ReactFlow>
        </div>
    );
}