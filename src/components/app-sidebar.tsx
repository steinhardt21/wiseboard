import { Calendar, Home, Inbox, User, Settings } from "lucide-react"

import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarTrigger
} from "@/components/ui/sidebar"
import { ModeToggle } from "./mode-toggle"
import { Separator } from "@/components/ui/separator"
import { DraggableDigestNode } from "./draggable-digest-node"



const menuItems = [
    {
      title: "Dashboard",
      url: "#",
      icon: Home,
    },
    {
      title: "Settings",
      url: "#",
      icon: Settings,
    },
    {
      title: "Profile",
      url: "#",
      icon: User,
    },
  ]
  

export function AppSidebar() {
    return (
        <Sidebar collapsible="icon">
            <SidebarContent>
                <SidebarGroup>
                    <SidebarGroupLabel>Application</SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            {menuItems.map((item) => (
                                <SidebarMenuItem key={item.title}>
                                    <SidebarMenuButton asChild tooltip={item.title}>
                                        <a href={item.url}>
                                            <item.icon />
                                            <span>{item.title}</span>
                                        </a>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            ))}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
                <Separator className="mb-2" />
                
                <SidebarGroup>
                    <SidebarGroupLabel>Nodes</SidebarGroupLabel>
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