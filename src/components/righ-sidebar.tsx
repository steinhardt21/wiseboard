"use client"

import { Preloaded, usePreloadedQuery } from "convex/react";
import { Tweet } from "react-tweet"
import * as React from "react"
import {
    Settings,
    Zap,
    X,
} from "lucide-react"

import { api } from "../../convex/_generated/api";
import { Button } from "@/components/ui/button"
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"

export function RightSidebar(props: { preloadedX: Preloaded<typeof api.x.getRecentX> }) {

  const [isOpen, setIsOpen] = React.useState(false)
  const x = usePreloadedQuery(props.preloadedX);

  const onDragStart = (event, nodeType, data) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.setData('application/reactflow-data', JSON.stringify(data));
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <>
      {/* Floating trigger button */}
      <Button
        onClick={() => setIsOpen(!isOpen)}
        size="lg"
        className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-lg z-40 pointer-events-auto"
      >
        <Settings className="h-6 w-6" />
      </Button>

      {isOpen && (
        <div className="fixed inset-0 bg-background/80 z-40 animate-in fade-in pointer-events-none" />
      )}

      {/* Right sidebar */}
      <div
        className={cn(
          "fixed top-0 right-0 h-full w-[400px] bg-sidebar border-l border-sidebar-border shadow-2xl z-50 transition-transform duration-300 ease-in-out pointer-events-auto",
          isOpen ? "translate-x-0" : "translate-x-full",
        )}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-sidebar-border">
            <div className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-sidebar-primary" />
              <h2 className="font-semibold text-sidebar-foreground">Recent X Pannel</h2>
            </div>
            <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)} className="h-8 w-8">
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* Scrollable content */}
          <ScrollArea className="flex-1 h-0 p-4">
              {x.map((x) => (
                <div  key={x.x_id} className="dndnode input" onDragStart={(event) => onDragStart(event, 'x', { x_id: x.x_id })} draggable>
                <Tweet id={x.x_id} />
                </div>
              ))}
            <ScrollBar orientation="vertical" />
          </ScrollArea>

        </div>
      </div>
    </>
  )
}
