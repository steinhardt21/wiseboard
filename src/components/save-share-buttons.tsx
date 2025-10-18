"use client"

import { Save, Share2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useMutation } from "convex/react"
import { api } from "../../convex/_generated/api"
import { toast } from "sonner"
import { useState } from "react"

export function SaveShareButtons() {
    const generateShareLink = useMutation(api.flow.generateShareLink);
    const [isSharing, setIsSharing] = useState(false);

    const handleSave = () => {
        // The board auto-saves, but this provides manual save feedback
        const event = new CustomEvent('manual-save');
        window.dispatchEvent(event);
    };

    const handleShare = async () => {
        setIsSharing(true);
        try {
            // Generate share ID
            const shareId = await generateShareLink();
            
            // Create shareable URL
            const shareUrl = `${window.location.origin}/share/${shareId}`;
            
            // Copy to clipboard
            await navigator.clipboard.writeText(shareUrl);
            
            toast.success('Link copied!', {
                description: 'Anyone with this link can view your board (read-only).'
            });
        } catch (error) {
            toast.error('Failed to generate share link', {
                description: 'Please save your work first and try again.'
            });
        } finally {
            setIsSharing(false);
        }
    };

    return (
        <div className="flex gap-2 group-data-[collapsible=icon]:flex-col group-data-[collapsible=icon]:gap-1">
            <Button 
                onClick={handleSave}
                size="sm"
                className="flex-1 gap-2 group-data-[collapsible=icon]:w-8 group-data-[collapsible=icon]:h-8 group-data-[collapsible=icon]:p-0 group-data-[collapsible=icon]:flex-none"
                variant="default"
            >
                <Save className="h-4 w-4 group-data-[collapsible=icon]:h-4 group-data-[collapsible=icon]:w-4" />
                <span className="group-data-[collapsible=icon]:sr-only">Save</span>
            </Button>
            <Button 
                onClick={handleShare}
                size="sm"
                className="flex-1 gap-2 group-data-[collapsible=icon]:w-8 group-data-[collapsible=icon]:h-8 group-data-[collapsible=icon]:p-0 group-data-[collapsible=icon]:flex-none"
                variant="outline"
                disabled={isSharing}
            >
                <Share2 className="h-4 w-4 group-data-[collapsible=icon]:h-4 group-data-[collapsible=icon]:w-4" />
                <span className="group-data-[collapsible=icon]:sr-only">
                    {isSharing ? 'Sharing...' : 'Share'}
                </span>
            </Button>
        </div>
    );
}

