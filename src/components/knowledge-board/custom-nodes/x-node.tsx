import { Tweet } from "react-tweet"
import { Handle, Position } from '@xyflow/react';
import { Button } from "@/components/ui/button"

export function XNode({ data }: { data: { x_id: string } }) {
    return (
        <>
            {/* Target handle positioned over the left button */}
            <Handle 
                type="target" 
                position={Position.Left} 
                style={{ 
                    left: '10px', 
                    top: '45px', 
                    width: '24px', 
                    height: '24px', 
                    background: 'transparent',
                    border: 'none',
                    zIndex: 50
                }} 
            />
            {/* Source handle positioned over the right button */}
            <Handle 
                type="source" 
                position={Position.Right} 
                style={{ 
                    right: '10px', 
                    top: '45px', 
                    width: '34px', 
                    height: '24px', 
                    background: 'transparent', 
                    border: 'none',
                    zIndex: 50
                }} 
            />
            
            <div className="relative">
                {/* Connection buttons overlay */}
                <div className="absolute top-1 left-2 z-40">
                    {/* Input connection - left dot */}
                    <Button
                        variant="ghost"
                        size="icon-sm"
                        className="note-dot h-3 w-3 rounded-full bg-foreground p-0 transition-all hover:bg-foreground/80 hover:scale-110 cursor-crosshair"
                        title="Input connection"
                    />
                </div>
                
                <div className="absolute top-1 right-2 z-40">
                    {/* Output connection - right side */}
                    <Button
                        variant="ghost"
                        size="icon-sm"
                        className="note-dot h-3 w-3 rounded-full border-2 border-muted-foreground bg-transparent p-0 transition-all hover:border-muted-foreground/80 hover:bg-transparent hover:scale-110 cursor-crosshair"
                        title="Output connection"
                    />
                </div>
                
                <Tweet id={data.x_id} />
            </div>
        </>
    );
}