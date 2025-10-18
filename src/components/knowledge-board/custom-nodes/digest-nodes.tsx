"use client"

import { useState, memo, useCallback, useEffect, useRef } from "react"
import { NodeResizer, Handle, Position, type NodeProps, useReactFlow } from "@xyflow/react"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"
import { Sparkles, Hash, Star } from "lucide-react"

function DigestNodeComponent({ data, selected, id }: NodeProps) {
  const [isGenerating, setIsGenerating] = useState(false)
  const [digestContent, setDigestContent] = useState<string>("")
  const [streamingContent, setStreamingContent] = useState<string>("")
  const [isStreaming, setIsStreaming] = useState(false)
  const { getNodes, getEdges } = useReactFlow()
  const streamIntervalRef = useRef<NodeJS.Timeout | null>(null)

  // Function to collect X post IDs from connected question nodes
  const getConnectedXPostIds = useCallback(() => {
    const edges = getEdges()
    const nodes = getNodes()
    
    // Find edges that target this digest node
    const incomingEdges = edges.filter(edge => edge.target === id)
    
    const xPostIds: string[] = []
    
    incomingEdges.forEach(edge => {
      const sourceNode = nodes.find(node => node.id === edge.source)
      
      if (sourceNode?.type === 'question') {
        // Find all X nodes connected to this question node
        const questionToXEdges = edges.filter(e => e.source === sourceNode.id)
        
        questionToXEdges.forEach(qEdge => {
          const xNode = nodes.find(node => node.id === qEdge.target && node.type === 'x')
          if (xNode?.data?.x_id && typeof xNode.data.x_id === 'string') {
            xPostIds.push(xNode.data.x_id)
          }
        })
      }
    })
    
    return [...new Set(xPostIds)] // Remove duplicates
  }, [id, getNodes, getEdges])

  // Function to simulate streaming text effect
  const streamText = useCallback((text: string) => {
    // Clear any existing interval
    if (streamIntervalRef.current) {
      clearInterval(streamIntervalRef.current)
    }
    
    setIsStreaming(true)
    setStreamingContent("")
    
    const words = text.split(' ')
    let currentIndex = 0
    
    streamIntervalRef.current = setInterval(() => {
      if (currentIndex < words.length) {
        setStreamingContent(prev => {
          const newContent = currentIndex === 0 ? words[0] : prev + ' ' + words[currentIndex]
          return newContent
        })
        currentIndex++
      } else {
        if (streamIntervalRef.current) {
          clearInterval(streamIntervalRef.current)
          streamIntervalRef.current = null
        }
        setIsStreaming(false)
        setDigestContent(text)
        setStreamingContent("")
      }
    }, 100) // Adjust speed here (100ms per word)
  }, [])

  // Cleanup effect
  useEffect(() => {
    return () => {
      if (streamIntervalRef.current) {
        clearInterval(streamIntervalRef.current)
      }
    }
  }, [])

  const handleGenerate = async () => {
    const xPostIds = getConnectedXPostIds()
    
    if (xPostIds.length === 0) {
      toast.error("No X posts connected", {
        description: "Connect this node to a question node with X posts first"
      })
      return
    }
    
    setIsGenerating(true)
    setDigestContent("") // Clear existing content
    setStreamingContent("") // Clear streaming content
    setIsStreaming(false) // Stop any existing streaming
    
    const loadingToast = toast.loading("Creating digest...", {
      description: `Processing ${xPostIds.length} X post${xPostIds.length > 1 ? 's' : ''}`
    })
    
    try {
      const response = await fetch('/api/create-digest', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ x_post_ids: xPostIds }),
      })

      if (!response.ok) {
        throw new Error('Failed to create digest')
      }
      
      const data = await response.json()
      
      if (data.digest) {
        toast.dismiss(loadingToast)
        toast.success("Digest created successfully!", {
          description: "Your content summary is ready"
        })
        // Start streaming the text
        streamText(data.digest)
      } else {
        throw new Error('No digest content received')
      }
      
    } catch (error) {
      console.error('Error creating digest:', error)
      toast.dismiss(loadingToast)
      toast.error("Failed to create digest", {
        description: "Please try again or check your connection"
      })
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <>
      <NodeResizer minWidth={400} minHeight={300} maxWidth={800} maxHeight={600} isVisible={selected} />
      
      {/* Target handle - left side for incoming connections from question nodes */}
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
      
      {/* Source handle - right side for potential outgoing connections */}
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
          />
          
          <div className="flex items-center gap-2">
            {/* Hash icon */}
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
              <Hash className="h-4 w-4" />
            </div>
            <div className="text-left">
              <div className="font-semibold text-foreground">Digest Generator</div>
              <div className="text-xs text-muted-foreground">Create engaging digests</div>
            </div>
          </div>

          {/* Output connection - right side */}
          <Button
            variant="ghost"
            size="icon-sm"
            className="note-dot h-3 w-3 rounded-full border-2 border-muted-foreground bg-transparent p-0 transition-all hover:border-muted-foreground/80 hover:bg-transparent hover:scale-110 cursor-crosshair"
            title="Output connection"
          />
        </div>

        {/* Content Area */}
        <div className="flex-1 p-6 overflow-hidden">
          {(digestContent || streamingContent) ? (
            <div className="h-full overflow-y-auto scrollbar-thin scrollbar-thumb-muted-foreground/20 scrollbar-track-transparent hover:scrollbar-thumb-muted-foreground/40 pr-2">
              <div className="break-words text-sm leading-relaxed text-foreground">
                {streamingContent || digestContent}
                {isStreaming && (
                  <span className="inline-block w-2 h-5 bg-blue-500 ml-1 animate-pulse" />
                )}
              </div>
            </div>
          ) : (
            <div className="flex h-full flex-col items-center justify-center text-center">
              {/* Star icon */}
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-muted/50">
                <Star className="h-6 w-6 text-muted-foreground" />
              </div>
              <h3 className="mb-2 text-lg font-medium text-muted-foreground">No content generated yet</h3>
              <p className="text-sm text-muted-foreground">Click Generate to create content</p>
            </div>
          )}
        </div>

        {/* Bottom bar */}
        <div className="note-bottom-bar flex items-center justify-between rounded-b-xl border-t border-border/30 bg-muted/50 px-6 py-3 text-sm backdrop-blur-sm">

          <Button
            variant="default"
            size="sm"
            className="h-auto gap-2 bg-blue-500 px-4 py-2 text-white hover:bg-blue-600"
            onClick={handleGenerate}
            disabled={isGenerating || isStreaming}
          >
            <Sparkles className={`h-4 w-4 ${(isGenerating || isStreaming) ? 'animate-spin' : ''}`} />
            <span>
              {isGenerating ? 'Generating...' : isStreaming ? 'Writing...' : 'Generate'}
            </span>
          </Button>
        </div>
      </div>
    </>
  )
}

export const DigestNode = memo(DigestNodeComponent)
