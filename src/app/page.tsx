import { preloadQuery } from "convex/nextjs";
import { api } from "../../convex/_generated/api";

import Board from "@/components/knowledge-board/board";
import { RightSidebar } from "@/components/righ-sidebar";


export default async function Home() {

  const preloadedX = await preloadQuery(api.x.getRecentX);
  return (
    <>
      <Board>
       <RightSidebar preloadedX={preloadedX} />
      </Board>
    </>
  );
}
