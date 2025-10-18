"use client"

import { useState, useCallback, useEffect } from 'react';
import { ReactFlow, ColorMode, Background, Controls, BackgroundVariant, ReactFlowProvider, ReactFlowInstance } from '@xyflow/react';
import { useTheme } from 'next-themes';
import { usePreloadedQuery } from 'convex/react';
import { api } from "../../../convex/_generated/api";

import '@xyflow/react/dist/style.css';
import { useMounted } from '@/hooks/use-mounted';
import { QuestionNode } from './custom-nodes/question-node';
import { XNode } from './custom-nodes/x-node';
import { DigestNode } from './custom-nodes/digest-nodes';

const nodeTypes = {
    question: QuestionNode,
    x: XNode,
    digest: DigestNode,
};

type Node = {
    id: string;
    position: { x: number; y: number };
    data: { label: string };
};

export default function SharedBoardClient({ preloadedFlow }: { preloadedFlow: any }) {
    const { theme } = useTheme();
    const mounted = useMounted();
    const flowData = usePreloadedQuery(preloadedFlow);
    
    const [nodes, setNodes] = useState<any[]>([]);
    const [edges, setEdges] = useState<any[]>([]);
    const [rfInstance, setRfInstance] = useState<ReactFlowInstance<
        Node,
        { id: string; source: string; target: string }
    > | null>(null);

    // Update nodes and edges when flowData changes
    useEffect(() => {
        if (flowData) {
            setNodes(flowData.nodes || []);
            setEdges(flowData.edges || []);
        }
    }, [flowData]);

    // Restore viewport when instance is ready
    useEffect(() => {
        if (rfInstance && flowData?.viewport) {
            rfInstance.setViewport(flowData.viewport);
        }
    }, [rfInstance, flowData?.viewport]);

    const onInit = useCallback((instance: any) => {
        setRfInstance(instance);
    }, []);

    // Loading state
    if (!mounted) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="text-lg">Loading shared board...</div>
            </div>
        );
    }

    // Not found state
    if (flowData === null) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="text-center">
                    <h1 className="text-2xl font-bold mb-2">Board Not Found</h1>
                    <p className="text-muted-foreground">This shared board doesn't exist or has been removed.</p>
                </div>
            </div>
        );
    }

    // Render board
    return (
        <ReactFlowProvider>
            <div style={{ width: '100vw', height: '100vh' }}>
                {/* Read-only banner */}
                <div style={{
                    position: 'absolute',
                    top: '40px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    zIndex: 10,
                    background: 'rgba(99, 102, 241, 0.9)',
                    color: 'white',
                    padding: '8px 20px',
                    borderRadius: '8px',
                    fontSize: '14px',
                    fontWeight: '500',
                    backdropFilter: 'blur(8px)'
                }}>
                    👁️ Read-Only View - This board is shared with you
                </div>

                <ReactFlow
                    nodes={nodes}
                    edges={edges.map((edge: any) => ({
                        ...edge,
                        animated: true,
                        style: {
                            stroke: '#6366f1',
                            strokeWidth: 2,
                            strokeOpacity: 0.5
                        }
                    }))}
                    onInit={onInit}
                    colorMode={theme as ColorMode}
                    fitView
                    nodeTypes={nodeTypes}
                    minZoom={0.1}
                    maxZoom={2}
                    preventScrolling={false}
                    nodesDraggable={false}
                    nodesConnectable={false}
                    elementsSelectable={false}
                    edgesFocusable={false}
                    nodesFocusable={false}
                    panOnDrag={true}
                    zoomOnScroll={true}
                    zoomOnPinch={true}
                >
                    <Controls showInteractive={false} />
                    <Background 
                        variant={BackgroundVariant.Dots}
                        gap={7}
                        size={1}
                        color="#94a3b8"
                        style={{ opacity: 0.4 }} 
                    />
                </ReactFlow>
            </div>
        </ReactFlowProvider>
    );
}

