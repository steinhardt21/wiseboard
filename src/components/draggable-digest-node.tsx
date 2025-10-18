"use client"

import { Hash } from "lucide-react"
import { SidebarMenuItem } from "@/components/ui/sidebar"

export function DraggableDigestNode() {
    const onDragStart = (event: React.DragEvent, nodeType: string, data: any) => {
        event.dataTransfer.setData('application/reactflow', nodeType);
        event.dataTransfer.setData('application/reactflow-data', JSON.stringify(data));
        event.dataTransfer.effectAllowed = 'move';
    };

    return (
        <SidebarMenuItem>
            <div 
                className="dndnode cursor-grab active:cursor-grabbing p-3 rounded-lg border border-border/50 bg-card/95 shadow-sm backdrop-blur-sm hover:shadow-md transition-all duration-200 group-data-[collapsible=icon]:p-2 group-data-[collapsible=icon]:justify-center"
                onDragStart={(event) => onDragStart(event, 'digest', { label: 'New Digest' })}
                draggable
            >
                <div className="flex items-center gap-3 group-data-[collapsible=icon]:gap-0 group-data-[collapsible=icon]:justify-center">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 text-blue-600 group-data-[collapsible=icon]:h-6 group-data-[collapsible=icon]:w-6">
                        <Hash className="h-4 w-4 group-data-[collapsible=icon]:h-3 group-data-[collapsible=icon]:w-3" />
                    </div>
                    <div className="text-left group-data-[collapsible=icon]:sr-only">
                        <div className="font-medium text-sm text-foreground">Digest Generator</div>
                        <div className="text-xs text-muted-foreground">Create engaging digests</div>
                    </div>
                </div>
            </div>
        </SidebarMenuItem>
    )
}
