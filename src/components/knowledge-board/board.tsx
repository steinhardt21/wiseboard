"use client"

import { useState, useCallback, DragEvent, useEffect } from 'react';
import { ReactFlow, applyNodeChanges, applyEdgeChanges, addEdge, ColorMode, Background, Controls, BackgroundVariant, ReactFlowProvider, ReactFlowInstance, MiniMap, getConnectedEdges, getIncomers, getOutgoers } from '@xyflow/react';
import { useTheme } from 'next-themes';
import { useMutation, useQuery } from 'convex/react';
import { api } from '../../../convex/_generated/api';
import { toast } from 'sonner';

import '@xyflow/react/dist/style.css';
import { useMounted } from '@/hooks/use-mounted';
import { QuestionNode } from './custom-nodes/question-node';
import { XNode } from './custom-nodes/x-node';
import { DigestNode } from './custom-nodes/digest-nodes';

const initialNodes = [];
const initialEdges = [{ id: 'n1-n2', source: 'n1', target: 'n2' }];


const nodeTypes = {
    question: QuestionNode,
    x: XNode,
    digest: DigestNode,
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
    
    // Convex hooks
    const saveFlow = useMutation(api.flow.saveFlow);
    const flowData = useQuery(api.flow.getFlow);
    const [isRestored, setIsRestored] = useState(false);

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

    const onNodesDelete = useCallback(
        (deleted) => {
            setEdges((edges) => {
                const remainingEdges = edges.filter((edge) => !deleted.find((node) => node.id === edge.source || node.id === edge.target));
                
                const reconnectEdges = deleted.flatMap((node) => {
                    const incomers = getIncomers(node, nodes, edges);
                    const outgoers = getOutgoers(node, nodes, edges);
                    
                    return incomers.flatMap(({ id: source }) =>
                        outgoers.map(({ id: target }) => ({
                            id: `${source}-${target}`,
                            source,
                            target,
                        }))
                    );
                });
                
                return [...remainingEdges, ...reconnectEdges];
            });
        },
        [nodes, edges]
    );

    // Auto-restore flow on mount
    useEffect(() => {
        if (flowData && !isRestored && rfInstance) {
            if (flowData.nodes) setNodes(flowData.nodes);
            if (flowData.edges) setEdges(flowData.edges);
            if (flowData.viewport) rfInstance.setViewport(flowData.viewport);
            setIsRestored(true);
        }
    }, [flowData, isRestored, rfInstance]);

    // Auto-save on changes (debounced)
    useEffect(() => {
        if (!isRestored || !rfInstance) return;
        
        const timeoutId = setTimeout(() => {
            const flow = rfInstance.toObject();
            saveFlow({
                nodes: flow.nodes,
                edges: flow.edges,
                viewport: flow.viewport,
            });
        }, 1000); // Debounce by 1 second
        
        return () => clearTimeout(timeoutId);
    }, [nodes, edges, isRestored, rfInstance, saveFlow]);

    // Handle manual save event
    useEffect(() => {
        const handleManualSave = async () => {
            if (!rfInstance) return;
            
            const flow = rfInstance.toObject();
            await saveFlow({
                nodes: flow.nodes,
                edges: flow.edges,
                viewport: flow.viewport,
            });
            
            toast.success('Flow saved!', {
                description: 'Your work has been saved successfully.'
            });
        };

        window.addEventListener('manual-save', handleManualSave);
        return () => window.removeEventListener('manual-save', handleManualSave);
    }, [rfInstance, saveFlow]);

    // Handle share event
    useEffect(() => {
        const handleShare = () => {
            toast.success('Link copied!', {
                description: 'Share this link to collaborate with others.'
            });
        };

        window.addEventListener('share-flow', handleShare);
        return () => window.removeEventListener('share-flow', handleShare);
    }, []);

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
            newNode.style = { width: 300, height: 300 };
            newNode.resizable = true;
        } else if (type === 'digest') {
            newNode.style = { width: 300, height: 300 };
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
                
                // Determine node type based on modifier keys
                let nodeType = 'question'; // default
                let nodeLabel = `Question ${nodes.length + 1}`;
                
                if (event.shiftKey) {
                    nodeType = 'digest';
                    nodeLabel = `Digest ${nodes.length + 1}`;
                }
                
                const newNode = {
                    id: `${nodes.length + 1}`,
                    position,
                    data: { label: nodeLabel },
                    type: nodeType,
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
                        return {
                            ...edge,
                            animated: enableEdgeAnimations && !isDragging, // ← ANIMATION CONTROL
                            style: {
                                stroke: '#6366f1',
                                strokeWidth: 2,
                                strokeOpacity: 0.5
                            }
                            // markerEnd removed - no arrowhead
                        };
                    })}
                    onNodesChange={onNodesChange}
                    onEdgesChange={onEdgesChange}
                    onConnect={onConnect}
                    onNodesDelete={onNodesDelete}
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