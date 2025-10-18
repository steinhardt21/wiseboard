import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarTrigger
} from "@/components/ui/sidebar"
import { ModeToggle } from "./mode-toggle"
import { Separator } from "@/components/ui/separator"
import { DraggableDigestNode } from "./draggable-digest-node"
import { SaveShareButtons } from "./save-share-buttons"

export function AppSidebar() {
    return (
        <Sidebar collapsible="icon">
            <SidebarHeader className="p-4 group-data-[collapsible=icon]:p-2">
                <SaveShareButtons />
            </SidebarHeader>
            <Separator />
            <SidebarContent>
                
                <SidebarGroup>
                    <SidebarGroupLabel className="group-data-[collapsible=icon]:sr-only">Nodes</SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            <DraggableDigestNode />
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>

            </SidebarContent>
            <SidebarFooter>
                <Separator className="mb-2" />
                <SidebarTrigger />
                <ModeToggle />
            </SidebarFooter>
        </Sidebar>
    )
}