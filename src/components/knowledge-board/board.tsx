"use client"

import { useState, useCallback, DragEvent } from 'react';
import { ReactFlow, applyNodeChanges, applyEdgeChanges, addEdge, ColorMode, Background, Controls, BackgroundVariant, ReactFlowProvider, ReactFlowInstance } from '@xyflow/react';
import { useTheme } from 'next-themes';

import '@xyflow/react/dist/style.css';
import { useMounted } from '@/hooks/use-mounted';
import { QuestionNode } from './custom-nodes/question-node';
import { XNode } from './custom-nodes/x-node';

const initialNodes = [
    { 
        id: 'n1', 
        position: { x: 0, y: 0 }, 
        data: { label: 'Node 1' }, 
        type: 'question', 
        style: { width: 600, height: 300 },
        resizable: true
    },
    { 
        id: 'n2', 
        position: { x: 0, y: 400 }, 
        data: { label: 'Node 2' }, 
        type: 'question', 
        style: { width: 600, height: 300 },
        resizable: true
    },
    { 
        id: 'n3', 
        position: { x: 0, y: 800 }, 
        data: { label: 'Node 3', x_id: '1979202064237334808' }, 
        type: 'x' 
    },
];
const initialEdges = [{ id: 'n1-n2', source: 'n1', target: 'n2' }];


const nodeTypes = {
    question: QuestionNode,
    x: XNode,
};

let id = 0;
const getId = () => `dndnode_${id++}`;

export default function Board({ children }: { children: React.ReactNode }) {
    const { theme } = useTheme();
    const mounted = useMounted();
    const [nodes, setNodes] = useState(initialNodes);
    const [edges, setEdges] = useState(initialEdges);
    const [reactFlowInstance, setReactFlowInstance] = useState<any>(null);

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

    const onDragOver = useCallback((event: DragEvent) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
    }, []);

    const onDrop = useCallback((event: DragEvent) => {
        event.preventDefault();

        if (!reactFlowInstance) return;

        const type = event.dataTransfer.getData('application/reactflow');
        const data = event.dataTransfer.getData('application/reactflow-data');

        if (!type) return;

        const position = reactFlowInstance.screenToFlowPosition({
            x: event.clientX,
            y: event.clientY,
        });

        const newNode: any = {
            id: getId(),
            type,
            position,
            data: data ? JSON.parse(data) : { label: `${type} node` },
        };

        if (type === 'question') {
            newNode.style = { width: 600, height: 300 };
            newNode.resizable = true;
        }

        setNodes((nds) => nds.concat(newNode));
    }, [reactFlowInstance]);

    const onInit = useCallback((instance: any) => {
        setReactFlowInstance(instance);
    }, []);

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
        <ReactFlowProvider>
            <div style={{ width: '100vw', height: '100vh' }}>
                <ReactFlow
                    nodes={nodes}
                    edges={edges}
                    onNodesChange={onNodesChange}
                    onEdgesChange={onEdgesChange}
                    onConnect={onConnect}
                    onInit={onInit}
                    onDrop={onDrop}
                    onDragOver={onDragOver}
                    colorMode={theme as ColorMode}
                    deleteKeyCode={["Backspace", "Delete"]}
                    fitView
                    nodeTypes={nodeTypes}
                    zoomOnDoubleClick={false}
                    minZoom={0.1}
                    maxZoom={2}
                    preventScrolling={false}
                    nodesDraggable={true}
                    nodesConnectable={true}
                    elementsSelectable={true}
                >
                    <Controls />
                    <Background variant={BackgroundVariant.Dots}
                        gap={7}
                        size={1}
                        color="#94a3b8"
                        style={{ opacity: 0.4 }} />
                </ReactFlow>
            </div>
            {children}
        </ReactFlowProvider>
    );
}