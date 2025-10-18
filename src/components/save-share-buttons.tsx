"use client"

import { Save, Share2 } from "lucide-react"
import { Button } from "@/components/ui/button"

export function SaveShareButtons() {
    const handleSave = () => {
        // The board auto-saves, but this provides manual save feedback
        const event = new CustomEvent('manual-save');
        window.dispatchEvent(event);
    };

    const handleShare = () => {
        // Copy current URL to clipboard
        navigator.clipboard.writeText(window.location.href);
        const event = new CustomEvent('share-flow');
        window.dispatchEvent(event);
    };

    return (
        <div className="flex gap-2">
            <Button 
                onClick={handleSave}
                size="sm"
                className="flex-1 gap-2"
                variant="default"
            >
                <Save className="h-4 w-4" />
                <span className="group-data-[collapsible=icon]:hidden">Save</span>
            </Button>
            <Button 
                onClick={handleShare}
                size="sm"
                className="flex-1 gap-2"
                variant="outline"
            >
                <Share2 className="h-4 w-4" />
                <span className="group-data-[collapsible=icon]:hidden">Share</span>
            </Button>
        </div>
    );
}

