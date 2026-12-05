"use client"

import { XIcon } from "lucide-react"
import * as React from "react"
import { Drawer as DrawerPrimitive } from "vaul"

import { useIsKeyboardOpen } from "@/hooks/useIsKeyboardOpen"
import { useIsMobile } from "@/hooks/useIsMobile"
import { cn } from "@/lib/utils"

/**
 * Side drawers become bottom sheets on phones, whatever direction they ask for.
 * While the on-screen keyboard is open a swipe never drags the drawer, so a
 * form inside it can be scrolled.
 */
function Drawer({
  direction = "bottom",
  handleOnly,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Root>) {
  const isMobile = useIsMobile()
  const isKeyboardOpen = useIsKeyboardOpen()
  return (
    <DrawerPrimitive.Root
      data-slot="drawer"
      direction={isMobile ? "bottom" : direction}
      handleOnly={handleOnly || isKeyboardOpen}
      {...props}
    />
  )
}

function DrawerTrigger({
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Trigger>) {
  return <DrawerPrimitive.Trigger data-slot="drawer-trigger" {...props} />
}

function DrawerPortal({
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Portal>) {
  return <DrawerPrimitive.Portal data-slot="drawer-portal" {...props} />
}

function DrawerClose({
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Close>) {
  return <DrawerPrimitive.Close data-slot="drawer-close" {...props} />
}

function DrawerOverlay({
  className,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Overlay>) {
  return (
    <DrawerPrimitive.Overlay
      data-slot="drawer-overlay"
      className={cn(
        "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 z-50 bg-overlay",
        className
      )}
      {...props}
    />
  )
}

/**
 * Provides the live `DrawerContent` DOM node so descendants can portal popovers
 * (Calendar, ComboBox, etc.) inside the drawer instead of `document.body`.
 * Portaling outside makes those popovers a sibling of the modal Dialog, which
 * Radix marks `aria-hidden`/`inert`, breaking interaction.
 */
const DrawerContentContext = React.createContext<HTMLElement | null>(null)

function useDrawerContentContainer() {
  return React.useContext(DrawerContentContext)
}

function DrawerContent({
  className,
  children,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Content>) {
  const [container, setContainer] = React.useState<HTMLElement | null>(null)
  return (
    <DrawerPortal data-slot="drawer-portal">
      <DrawerOverlay />
      <DrawerPrimitive.Content
        ref={setContainer}
        data-slot="drawer-content"
        className={cn(
          "group/drawer-content bg-popover fixed z-50 flex h-auto flex-col",
          "data-[vaul-drawer-direction=top]:inset-x-0 data-[vaul-drawer-direction=top]:top-0 data-[vaul-drawer-direction=top]:mb-24 data-[vaul-drawer-direction=top]:max-h-[80vh] data-[vaul-drawer-direction=top]:rounded-b-lg data-[vaul-drawer-direction=top]:border-b",
          "data-[vaul-drawer-direction=bottom]:inset-x-0 data-[vaul-drawer-direction=bottom]:bottom-0 data-[vaul-drawer-direction=bottom]:mt-10 data-[vaul-drawer-direction=bottom]:max-h-[calc(100svh-2.5rem)] data-[vaul-drawer-direction=bottom]:rounded-t-[20px] data-[vaul-drawer-direction=bottom]:border-t data-[vaul-drawer-direction=bottom]:shadow-[0_-8px_30px_rgb(0_0_0/0.35)] data-[vaul-drawer-direction=bottom]:pb-[env(safe-area-inset-bottom)]",
          "data-[vaul-drawer-direction=right]:inset-y-0 data-[vaul-drawer-direction=right]:right-0 data-[vaul-drawer-direction=right]:w-3/4 data-[vaul-drawer-direction=right]:border-l data-[vaul-drawer-direction=right]:shadow-[-12px_0_40px_rgb(0_0_0/0.35)] data-[vaul-drawer-direction=right]:sm:max-w-(--panel-width)",
          "data-[vaul-drawer-direction=left]:inset-y-0 data-[vaul-drawer-direction=left]:left-0 data-[vaul-drawer-direction=left]:w-3/4 data-[vaul-drawer-direction=left]:border-r data-[vaul-drawer-direction=left]:shadow-[12px_0_40px_rgb(0_0_0/0.35)] data-[vaul-drawer-direction=left]:sm:max-w-(--panel-width)",
          className
        )}
        {...props}
      >
        <div className="bg-muted-foreground/40 mx-auto mt-2.5 hidden h-1.5 w-10 shrink-0 rounded-full group-data-[vaul-drawer-direction=bottom]/drawer-content:block" />
        <DrawerContentContext.Provider value={container}>
          {children}
        </DrawerContentContext.Provider>
      </DrawerPrimitive.Content>
    </DrawerPortal>
  )
}

function DrawerHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-header"
      className={cn(
        "flex flex-col gap-0.5 p-4 md:gap-1.5",
        className
      )}
      {...props}
    />
  )
}

function DrawerCloseButton({
  className,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Close>) {
  return (
    <DrawerClose
      data-slot="drawer-close-button"
      className={cn(
        "flex size-9 shrink-0 items-center justify-center rounded-full bg-muted/70 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:pointer-events-none",
        className
      )}
      {...props}
    >
      <XIcon className="size-4" />
      <span className="sr-only">Close</span>
    </DrawerClose>
  )
}

function DrawerFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-footer"
      className={cn("mt-auto flex flex-col gap-2 p-4", className)}
      {...props}
    />
  )
}

function DrawerTitle({
  className,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Title>) {
  return (
    <DrawerPrimitive.Title
      data-slot="drawer-title"
      className={cn("text-foreground font-semibold", className)}
      {...props}
    />
  )
}

function DrawerDescription({
  className,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Description>) {
  return (
    <DrawerPrimitive.Description
      data-slot="drawer-description"
      className={cn("text-muted-foreground text-sm", className)}
      {...props}
    />
  )
}

export {
  Drawer,
  DrawerPortal,
  DrawerOverlay,
  DrawerTrigger,
  DrawerClose,
  DrawerCloseButton,
  DrawerContent,
  DrawerHeader,
  DrawerFooter,
  DrawerTitle,
  DrawerDescription,
  useDrawerContentContainer,
}
