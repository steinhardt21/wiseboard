import { Tweet } from "react-tweet"
import { Handle, Position } from '@xyflow/react';


export function XNode({ data }: { data: { x_id: string } }) {
    return (
        <>
            <Handle type="target" position={Position.Top} className="z-10" />
            <Tweet id={data.x_id} />
            <Handle type="source" position={Position.Bottom} className="z-10" id="a" />
            <Handle type="source" position={Position.Right} className="z-10" id="b" />
            <Handle type="source" position={Position.Left} className="z-10" id="c" />
        </>
    );
}