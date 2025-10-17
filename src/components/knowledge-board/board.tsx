"use client"

import { useState, useCallback, DragEvent } from 'react';
import { ReactFlow, applyNodeChanges, applyEdgeChanges, addEdge, ColorMode, Background, Controls, BackgroundVariant, ReactFlowProvider, ReactFlowInstance, MiniMap } from '@xyflow/react';
import { useTheme } from 'next-themes';

import '@xyflow/react/dist/style.css';
import { useMounted } from '@/hooks/use-mounted';
import { QuestionNode } from './custom-nodes/question-node';
import { XNode } from './custom-nodes/x-node';

const initialNodes = [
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

type Node = {
    id: string;
    position: { x: number; y: number };
    data: { label: string };
};

export default function Board({ children }: { children: React.ReactNode }) {
    const { theme } = useTheme();
    const mounted = useMounted();
    const [nodes, setNodes] = useState(initialNodes);
    const [edges, setEdges] = useState(initialEdges);
    const [reactFlowInstance, setReactFlowInstance] = useState<any>(null);
    const [rfInstance, setRfInstance] = useState<ReactFlowInstance<
        Node,
        { id: string; source: string; target: string }
    > | null>(null);
    const [enableEdgeAnimations, setEnableEdgeAnimations] = useState(true);
    const [isDragging, setIsDragging] = useState(false);

    const onNodesChange = useCallback(
        (changes) => {
            // Check if any node is being dragged
            const isDraggingNode = changes.some((change: any) => change.type === 'position' && change.dragging);
            setIsDragging(isDraggingNode);
            setNodes((nodesSnapshot) => applyNodeChanges(changes, nodesSnapshot));
        },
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
        setRfInstance(instance);
    }, []);

    const onDoubleClick = useCallback(
        (event: React.MouseEvent<HTMLDivElement>) => {
            if (event.target instanceof HTMLElement && event.target.classList.contains('react-flow__pane')) {
                const { clientX, clientY } = event;
                const position = rfInstance?.screenToFlowPosition({ x: clientX, y: clientY }) || { x: 0, y: 0 };
                const newNode = {
                    id: `${nodes.length + 1}`,
                    position,
                    data: { label: `Node ${nodes.length + 1}` },
                    type: 'question',
                    style: { width: 600, height: 300 },
                    resizable: true
                };
                setNodes((nds: any) => nds.concat(newNode));
            }
        },
        [nodes, setNodes, rfInstance]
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
        <ReactFlowProvider>
            <div style={{ width: '100vw', height: '100vh' }}>
                <ReactFlow
                    nodes={nodes}
                    edges={edges.map((edge: any) => {
                        // Check if this edge is from a transcription node
                        const sourceNode = nodes.find((n: any) => n.id === edge.source);
                        const isTranscriptionEdge = sourceNode?.type === 'transcription';

                        return {
                            ...edge,
                            animated: enableEdgeAnimations && !isDragging, // ← ANIMATION CONTROL
                            style: {
                                stroke: isTranscriptionEdge ? '#a855f7' : '#6366f1',
                                strokeWidth: isTranscriptionEdge ? 3 : 2,
                                strokeOpacity: isTranscriptionEdge ? 0.7 : 0.5
                            },
                            markerEnd: {
                                type: 'arrowclosed',
                                color: isTranscriptionEdge ? '#a855f7' : '#6366f1',
                                width: 20,
                                height: 20,
                            }
                        };
                    })}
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
                    onDoubleClickCapture={(e) => onDoubleClick(e)}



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