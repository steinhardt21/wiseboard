"use client";
import { ReactFlowProvider as BaseReactFlowProvider } from '@xyflow/react';

export default function ReactFlowProvider({ children }: { children: React.ReactNode }) { 
    return (
        <BaseReactFlowProvider>
            {children}
        </BaseReactFlowProvider>
    );
}