import { preloadQuery } from "convex/nextjs";
import { api } from "../../../../convex/_generated/api";

import SharedBoardClient from "@/components/knowledge-board/shared-board-client";

export default async function SharePage({ params }: { params: { shareId: string } }) {
    const preloadedFlow = await preloadQuery(api.flow.getFlowByShareId, { share_id: params.shareId });
    return <SharedBoardClient preloadedFlow={preloadedFlow} />;
}

