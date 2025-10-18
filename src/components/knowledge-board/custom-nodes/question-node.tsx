"use client"

import { useState, useRef, useEffect, memo, useCallback } from "react"
import { NodeResizer, Handle, Position, type NodeProps, useReactFlow, Node } from "@xyflow/react"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"

function QuestionNodeComponent({ data, selected, id }: NodeProps) {
  const [content, setContent] = useState<string>(String(data?.label || `What is the capital of France?`))
  const [isGenerating, setIsGenerating] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const { getNode, addNodes, addEdges } = useReactFlow()

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto"
      textareaRef.current.style.height = textareaRef.current.scrollHeight + "px"
    }
  }, [content])

  const createXNode = useCallback((x_id: string, index: number) => {
    try {
      const currentNode = getNode(id!)
      if (!currentNode) {
        return null
      }
      
      const position = currentNode.position || { x: 0, y: 0 }
      
      const newNode: Node = {
        id: `x-${id}-${x_id}-${Date.now()}`,
        type: 'x',
        position: { 
          x: position.x + 700, 
          y: position.y + (index * 400) 
        },
        data: { x_id },
      }

      addNodes(newNode)
      
      const edge = { 
        id: `edge-${id}-${newNode.id}`, 
        source: id!, 
        target: newNode.id 
      }
      addEdges(edge)

      return newNode.id
    } catch (error) {
      console.error('Error creating X node:', error)
      return null
    }
  }, [id, addNodes, addEdges, getNode])

  const handleGenerate = async () => {
    if (!content.trim()) return
    
    setIsGenerating(true)
    toast.loading("Analyzing your question...", {
      description: "Finding relevant X posts"
    })
    
    try {
      const response = await fetch('/api/search-x', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ question: content }),
      })

      
      const data = await response.json()
      
      // Create X nodes for each result
      if (data.results && Array.isArray(data.results)) {
        const nodeCount = data.results.length
        data.results.forEach((result: { x_id: string }, index: number) => {
          createXNode(result.x_id, index)
        })
        
        // Show success toast
        toast.dismiss() // Dismiss loading toast
        if (nodeCount > 0) {
          toast.success(`Found ${nodeCount} relevant post${nodeCount > 1 ? 's' : ''}`, {
            description: "X nodes have been added to your knowledge board"
          })
        } else {
          toast.info("No relevant posts found", {
            description: "Try refining your question for better results"
          })
        }
      }
      
    } catch (error) {
      console.error('Error generating:', error)
      toast.dismiss() // Dismiss loading toast
      toast.error("Failed to generate X posts", {
        description: "Please try again or check your connection"
      })
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <>
      <NodeResizer minWidth={400} minHeight={300} maxWidth={1200} maxHeight={800} isVisible={selected} />
      {/* Target handle positioned over the left button */}
      <Handle 
        type="target" 
        position={Position.Left} 
        style={{ 
          left: '23px', 
          top: '24px', 
          width: '24px', 
          height: '24px', 
          background: 'transparent', 
          border: 'none',
          zIndex: 10
        }} 
      />
      {/* Source handle positioned over the right button */}
      <Handle 
        type="source" 
        position={Position.Right} 
        style={{ 
          right: '23px', 
          top: '24px', 
          width: '24px', 
          height: '24px', 
          background: 'transparent', 
          border: 'none',
          zIndex: 10
        }} 
      />
      <div className="note flex w-full h-full select-none flex-col rounded-xl border border-border/50 bg-card/95 shadow-2xl backdrop-blur-sm">
      {/* Header */}
      <div className="note-header flex h-12 items-center justify-between rounded-t-xl border-b border-border/30 px-4">
        {/* Input connection - left dot */}
        <Button
          variant="ghost"
          size="icon-sm"
          className="note-dot h-3 w-3 rounded-full bg-foreground p-0 transition-all hover:bg-foreground/80 hover:scale-110 cursor-crosshair"
          title="Input connection"
        >
          </Button>

          Twitter Analyst
        {/* Output connection - right side */}
        <Button
          variant="ghost"
          size="icon-sm"
          className="note-dot h-3 w-3 rounded-full border-2 border-muted-foreground bg-transparent p-0 transition-all hover:border-muted-foreground/80 hover:bg-transparent hover:scale-110 cursor-crosshair"
          title="Output connection"
        />
      </div>

      {/* Content */}
      <Textarea
        ref={textareaRef}
        value={content}
        onChange={(e) => setContent(e.target.value)}
        disabled={isGenerating}
        className="note-content min-h-[200px] flex-1 resize-none overflow-hidden border-0 bg-transparent px-8 py-6 text-[15px] leading-relaxed text-foreground placeholder:text-muted-foreground focus-visible:ring-0 disabled:opacity-50 disabled:cursor-not-allowed"
        placeholder="Type your note here..."
      />

      {/* Bottom bar */}
      <div className="note-bottom-bar flex items-center justify-between rounded-b-xl border-t border-border/30 bg-muted/50 px-6 py-3 text-sm backdrop-blur-sm">
        <span className="text-muted-foreground">claude-3-haiku</span>
        <Button
          variant="ghost"
          size="sm"
          className="h-auto gap-2 p-0 text-muted-foreground hover:bg-transparent hover:text-foreground"
          onClick={handleGenerate}
          disabled={isGenerating || !content.trim()}
        >
          <span>{isGenerating ? 'Generating...' : 'Generate'}</span>
          <svg width="12" height="12" viewBox="0 0 10 10" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M0.5 6.5H8.5C9.05228 6.5 9.5 6.05228 9.5 5.5V2.5C9.5 1.94772 9.05228 1.5 8.5 1.5H5.5M0.5 6.5L3 4M0.5 6.5L3 9"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </Button>
      </div>
    </div>
    </>
  )
}

export const QuestionNode = memo(QuestionNodeComponent)
