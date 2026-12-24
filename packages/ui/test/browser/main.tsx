import * as stylex from "@stylexjs/stylex";
import { useState } from "react";
import { createRoot } from "react-dom/client";

import AccountCreationForm from "../../../../docs/src/docs/_content/components/card/AccountCreationForm";
import ArrowOnlyCarousel from "../../../../docs/src/docs/_content/components/carousel/ArrowOnly";
import InsideCarousel from "../../../../docs/src/docs/_content/components/carousel/InsideControls";
import VerticalCarousel from "../../../../docs/src/docs/_content/components/carousel/Vertical";
import InputVariants from "../../../../docs/src/docs/_content/components/input/Variants";
import PaginationExample from "../../../../docs/src/docs/_content/components/pagination/Default";
import SidebarExample from "../../../../docs/src/docs/_content/components/sidebar/Default";
import ToastPositions from "../../../../docs/src/docs/_content/components/toast/Positions";
import ToggleGroupVariants from "../../../../docs/src/docs/_content/components/toggle-group/Variants";
import ToggleVariants from "../../../../docs/src/docs/_content/components/toggle/Variants";
import TypographyExample from "../../../../docs/src/docs/_content/foundations/typography/TypographyExample";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../../dist/accordion.js";
import { Button } from "../../dist/button.js";
import { Card, CardContent, CardDescription } from "../../dist/card.js";
import {
  Combobox,
  ComboboxInput,
  ComboboxPopup,
  ComboboxList,
  ComboboxCollection,
  ComboboxItem,
} from "../../dist/combobox.js";
import { DatePicker } from "../../dist/date-picker.js";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "../../dist/dialog.js";
import {
  Drawer,
  DrawerTrigger,
  DrawerContent,
  DrawerTitle,
  DrawerDescription,
} from "../../dist/drawer.js";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "../../dist/dropdown-menu.js";
import { HoverCard, HoverCardTrigger, HoverCardContent } from "../../dist/hover-card.js";
import { Input } from "../../dist/input.js";
import { Link } from "../../dist/link.js";
import { Popover, PopoverTrigger, PopoverContent } from "../../dist/popover.js";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectPopup,
  SelectList,
  SelectItem,
} from "../../dist/select.js";
import {
  SidebarProvider,
  SidebarGroup,
  SidebarGroupTrigger,
  SidebarGroupContent,
  SidebarGroupLabel,
} from "../../dist/sidebar.js";
import { Snackbar } from "../../dist/snackbar.js";
import { StatusPill } from "../../dist/status-pill.js";
import { Tabs, TabsList, TabsTrigger } from "../../dist/tabs.js";
import { themeClassNames } from "../../dist/theme.js";
import { Toaster, toast } from "../../dist/toast.js";
import { Toggle } from "../../dist/toggle.js";
import { Tooltip, TooltipProvider, TooltipTrigger, TooltipContent } from "../../dist/tooltip.js";
import { VisualSheet } from "../visual/VisualSheet";
import { DocumentationExample } from "./documentation-examples";
import SnackbarPositionExample from "./SnackbarOptions";
import { brandColors, brandShadows } from "./theme.stylex";
import ToggleIcons from "./ToggleIcons";

import "../../dist/global.css";

const params = new URLSearchParams(location.search);
const fixture = params.get("fixture");
document.documentElement.dataset.bolerishTheme = params.get("theme") === "dark" ? "dark" : "light";
if (params.has("legacyTheme")) {
  document.documentElement.className =
    themeClassNames[params.get("theme") === "dark" ? "dark" : "light"];
  delete document.documentElement.dataset.bolerishTheme;
}
if (params.has("customTheme"))
  document.documentElement.className = stylex.props(brandColors, brandShadows).className ?? "";
document.documentElement.dataset.bolerishMotion =
  params.get("motion") === "system" ? "system" : "off";
const options = ["React", "Vue", "Svelte"];
function SelectExample() {
  return (
    <Select items={Object.fromEntries(options.map((value) => [value, value]))}>
      <SelectTrigger aria-label="Framework">
        <SelectValue placeholder="Choose framework" />
      </SelectTrigger>
      <SelectPopup>
        <SelectList>
          {options.map((value) => (
            <SelectItem key={value} value={value}>
              {value}
            </SelectItem>
          ))}
        </SelectList>
      </SelectPopup>
    </Select>
  );
}
function ComboboxMultipleExample() {
  return (
    <Combobox items={["React", "Vue", "Svelte"]} multiple defaultValue={["React", "Vue"]}>
      <ComboboxInput aria-label="Frameworks" />
      <ComboboxPopup>
        <ComboboxList>
          <ComboboxCollection>
            {(value: string) => (
              <ComboboxItem key={value} value={value}>
                {value}
              </ComboboxItem>
            )}
          </ComboboxCollection>
        </ComboboxList>
      </ComboboxPopup>
    </Combobox>
  );
}
function ComboboxExample() {
  return (
    <Combobox items={options}>
      <ComboboxInput
        aria-label="Framework"
        triggerLabel="옵션 열기"
        {...(params.has("noAddons") ? { startAddon: null, endAddon: null } : {})}
      />
      <ComboboxPopup>
        <ComboboxList>
          <ComboboxCollection>
            {(value: string) => (
              <ComboboxItem key={value} value={value}>
                {value}
              </ComboboxItem>
            )}
          </ComboboxCollection>
        </ComboboxList>
      </ComboboxPopup>
    </Combobox>
  );
}
function ModalBehaviorExample() {
  const [count, setCount] = useState(0);
  const modalParam = params.get("modal") ?? "true";
  const modal = modalParam === "true" ? true : modalParam === "false" ? false : "trap-focus";
  const Content = (
    <>
      <DialogTitle>Edit project</DialogTitle>
      <DialogDescription>Change the project name.</DialogDescription>
    </>
  );
  return (
    <main>
      <button onClick={() => setCount((value) => value + 1)}>Behind {count}</button>
      {params.get("kind") === "drawer" ? (
        <Drawer
          modal={modal}
          {...(params.has("overlay") ? { overlay: params.get("overlay") as "visible" } : {})}
        >
          <DrawerTrigger render={<Button>Open drawer</Button>} />
          <DrawerContent>
            <DrawerTitle>Edit project</DrawerTitle>
            <DrawerDescription>Change the project name.</DrawerDescription>
          </DrawerContent>
        </Drawer>
      ) : (
        <Dialog modal={modal}>
          <DialogTrigger render={<Button>Open dialog</Button>} />
          <DialogContent>{Content}</DialogContent>
        </Dialog>
      )}
    </main>
  );
}
function DialogExample() {
  return (
    <Dialog>
      <DialogTrigger render={<Button>Open dialog</Button>} />
      <DialogContent>
        <DialogTitle>Edit project</DialogTitle>
        <DialogDescription>Change the project name.</DialogDescription>
        <input aria-label="Project name" />
        <button>Save</button>
      </DialogContent>
    </Dialog>
  );
}
function NestedModalExample() {
  const Parent = params.get("parent") === "drawer" ? Drawer : Dialog;
  const ParentTrigger = params.get("parent") === "drawer" ? DrawerTrigger : DialogTrigger;
  const ParentContent = params.get("parent") === "drawer" ? DrawerContent : DialogContent;
  const ParentTitle = params.get("parent") === "drawer" ? DrawerTitle : DialogTitle;
  const ParentDescription =
    params.get("parent") === "drawer" ? DrawerDescription : DialogDescription;
  return (
    <Parent>
      <ParentTrigger render={<Button>Open parent</Button>} />
      <ParentContent>
        <ParentTitle>Parent modal</ParentTitle>
        <ParentDescription>Parent details</ParentDescription>
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button>Open menu</Button>} />
          <DropdownMenuContent>
            <DropdownMenuItem>Menu action</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <Dialog>
          <DialogTrigger render={<Button>Open child</Button>} />
          <DialogContent style={{ width: 600, height: 400 }}>
            <DialogTitle>Child modal</DialogTitle>
            <DialogDescription>Child details</DialogDescription>
            <Button>Child action</Button>
          </DialogContent>
        </Dialog>
      </ParentContent>
    </Parent>
  );
}
function DatePickerExample() {
  const [value, setValue] = useState<Date | undefined>(new Date(2020, 0, 15));
  return (
    <DatePicker
      {...(params.get("mode") === "controlled"
        ? { value, onValueChange: setValue }
        : { defaultValue: new Date(2020, 0, 15) })}
      format={(date) => `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`}
    />
  );
}
function App() {
  if (fixture === "accordion-width")
    return (
      <div style={{ display: "flex", justifyContent: "center" }}>
        <div style={{ display: "flex", justifyContent: "center", minWidth: 0 }}>
          <Accordion>
            <AccordionItem value="shipping">
              <AccordionTrigger>Delivery</AccordionTrigger>
              <AccordionContent>
                Standard delivery takes two to three business days, excluding public holidays.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </div>
    );
  if (fixture === "date-picker-value") return <DatePickerExample />;
  if (fixture === "visual") return <VisualSheet id={params.get("sheet")!} />;
  if (fixture === "destructive")
    return (
      <>
        <Button variant="destructive">Delete</Button>
        <Button variant="destructive" disabled>
          Unavailable
        </Button>
      </>
    );
  if (fixture === "secondary")
    return (
      <>
        <Button variant="secondary">Preview</Button>
        <Button variant="secondary" disabled>
          Unavailable
        </Button>
        <Button variant="outline">Outlined</Button>
      </>
    );
  if (fixture === "modal-nested") return <NestedModalExample />;
  if (fixture === "input-variants")
    return (
      <main>
        <h1>Input variants</h1>
        <InputVariants />
        <Input aria-label="Invalid none" variant="none" aria-invalid defaultValue="Invalid" />
        <Input
          aria-label="Invalid underline"
          variant="underline"
          aria-invalid
          defaultValue="Invalid"
        />
        <Input aria-label="Required none" variant="none" required />
        <Input aria-label="Required underline" variant="underline" required />
        <Input aria-label="Disabled none" variant="none" disabled defaultValue="Disabled" />
        <Input
          aria-label="Disabled underline"
          variant="underline"
          disabled
          defaultValue="Disabled"
        />
      </main>
    );
  if (fixture === "snackbar-default") return <Snackbar>Saved</Snackbar>;
  if (fixture === "snackbar-uncontrolled") return <Snackbar duration={50}>Saved</Snackbar>;
  if (fixture === "status-legacy") return <StatusPill>Legacy status</StatusPill>;
  if (fixture === "carousel-controls") {
    if (params.get("variant") === "vertical") return <VerticalCarousel />;
    if (params.get("variant") === "inside") return <InsideCarousel />;
    return <ArrowOnlyCarousel />;
  }
  if (fixture === "hover-card-delay") {
    return (
      <HoverCard>
        <HoverCardTrigger delay={params.has("trigger") ? Number(params.get("trigger")) : undefined}>
          Preview destination
        </HoverCardTrigger>
        <HoverCardContent>Destination details</HoverCardContent>
      </HoverCard>
    );
  }
  if (fixture === "tooltip-delay") {
    const triggerDelay = params.has("trigger") ? Number(params.get("trigger")) : undefined;
    const content = (
      <Tooltip>
        <TooltipTrigger delay={triggerDelay} render={<Button aria-label="Timing help">?</Button>} />
        <TooltipContent>Timing information</TooltipContent>
      </Tooltip>
    );
    return params.has("provider") ? (
      <TooltipProvider delay={Number(params.get("provider"))}>{content}</TooltipProvider>
    ) : (
      content
    );
  }
  if (fixture === "link-arrow")
    return (
      <main>
        <Link href="#" arrow>
          With arrow
        </Link>
        <Link href="#">Without arrow</Link>
      </main>
    );
  if (fixture === "tabs-selection")
    return (
      <main>
        {(["slide", "fade"] as const).flatMap((selectionMotion) =>
          (["segmented", "underline"] as const).map((variant) => (
            <Tabs
              key={`${selectionMotion}-${variant}`}
              defaultValue="one"
              slide={selectionMotion === "slide"}
              variant={variant}
            >
              <TabsList aria-label={`${selectionMotion} ${variant}`}>
                <TabsTrigger value="one">One {selectionMotion}</TabsTrigger>
                <TabsTrigger value="two">Two {selectionMotion}</TabsTrigger>
              </TabsList>
            </Tabs>
          )),
        )}
      </main>
    );
  if (fixture === "status-position") return <SnackbarPositionExample />;
  if (fixture === "toggle-icon") return <ToggleIcons />;
  if (fixture === "documentation") return <DocumentationExample name={params.get("example")!} />;
  if (fixture === "select") return <SelectExample />;
  if (fixture === "combobox") return <ComboboxExample />;
  if (fixture === "modal-behavior") return <ModalBehaviorExample />;
  if (fixture === "combobox-multiple") return <ComboboxMultipleExample />;
  if (fixture === "menu")
    return (
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button>Actions</Button>} />
        <DropdownMenuContent>
          <DropdownMenuItem>Rename</DropdownMenuItem>
          <DropdownMenuItem>Archive</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  if (fixture === "drawer")
    return (
      <Drawer
        overlay={
          params.get("overlay") === "transparent"
            ? "transparent"
            : params.get("overlay") === "none"
              ? "none"
              : "visible"
        }
        swipeDirection={(params.get("direction") ?? "down") as "down" | "up" | "left" | "right"}
      >
        <DrawerTrigger render={<Button>Open drawer</Button>} />
        <DrawerContent>
          <DrawerTitle>Move project</DrawerTitle>
          <DrawerDescription>Choose a folder.</DrawerDescription>
          <input aria-label="Folder" />
        </DrawerContent>
      </Drawer>
    );
  if (fixture === "neutral-fills")
    return (
      <main>
        <ToggleVariants />
        <ToggleGroupVariants />
        <Toggle disabled>Unavailable</Toggle>
        <PaginationExample />
      </main>
    );
  if (fixture === "visual-system")
    return (
      <main>
        <TypographyExample />
        <AccountCreationForm />
      </main>
    );
  if (fixture === "surface")
    return (
      <div
        style={{
          background: params.has("pattern")
            ? "repeating-linear-gradient(90deg,oklch(17.763777% 0 0) 0 4px,oklch(94.911925% 0 0) 4px 8px)"
            : "oklch(45.703878% 0.087141 11.072122)",
          padding: 32,
        }}
      >
        <Card data-testid="surface" style={params.has("pattern") ? { height: 260 } : undefined}>
          <CardContent>
            <p>Primary text</p>
            <CardDescription data-testid="description">Supporting text</CardDescription>
            <Input aria-label="Surface field" />
            <DialogExample />
          </CardContent>
        </Card>
      </div>
    );
  if (fixture === "toast-positions") return <ToastPositions />;
  if (fixture === "toast")
    return (
      <>
        <Toaster closeLabel="알림 닫기" />
        <Button
          onClick={() =>
            toast.add({
              title: "First notification",
              timeout: 0,
              type: params.get("type") ?? undefined,
            })
          }
        >
          Add first
        </Button>
        <Button onClick={() => toast.add({ title: "Second notification", timeout: 0 })}>
          Add second
        </Button>
        <input aria-label="Editor" />
        <button
          onKeyDown={(e) => {
            if (e.key === "Escape") e.preventDefault();
          }}
        >
          Handled action
        </button>
        <DialogExample />
        <Popover>
          <PopoverTrigger render={<Button>Open popover</Button>} />
          <PopoverContent>
            <input aria-label="Popover field" />
          </PopoverContent>
        </Popover>
        <SelectExample />
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button>Actions</Button>} />
          <DropdownMenuContent>
            <DropdownMenuItem>Rename</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </>
    );
  return <DialogExample />;
}
function ControlledSidebarFixture() {
  const [open, setOpen] = useState(true);
  const [openMobile, setOpenMobile] = useState(false);
  return (
    <SidebarExample
      open={open}
      onOpenChange={setOpen}
      openMobile={openMobile}
      onOpenMobileChange={setOpenMobile}
    />
  );
}
function ControlledGroupFixture() {
  const [open, setOpen] = useState(false);
  return (
    <SidebarProvider>
      <SidebarGroup open={open} onOpenChange={setOpen}>
        <SidebarGroupTrigger>Controlled</SidebarGroupTrigger>
        <SidebarGroupContent>Controlled content</SidebarGroupContent>
      </SidebarGroup>
    </SidebarProvider>
  );
}
createRoot(document.getElementById("root")!).render(
  fixture === "sidebar-group-controlled" ? (
    <ControlledGroupFixture />
  ) : fixture === "sidebar-groups" ? (
    <SidebarProvider>
      <SidebarGroup>
        <SidebarGroupTrigger>Projects</SidebarGroupTrigger>
        <SidebarGroupContent>
          <a href="#project">Project link</a>
        </SidebarGroupContent>
      </SidebarGroup>
      <SidebarGroup>
        <SidebarGroupLabel>Plain</SidebarGroupLabel>
        <SidebarGroupContent>Plain content</SidebarGroupContent>
      </SidebarGroup>
    </SidebarProvider>
  ) : fixture === "sidebar-controlled" ? (
    <ControlledSidebarFixture />
  ) : fixture === "sidebar" ? (
    <div style={{ height: Number(params.get("height") ?? 600) }}>
      <SidebarExample
        collapsible={
          params.get("collapse") === "icon"
            ? "icon"
            : params.get("collapse") === "none"
              ? "none"
              : "offcanvas"
        }
        side={params.get("side") === "right" ? "right" : "left"}
        variant={
          params.get("variant") === "floating"
            ? "floating"
            : params.get("variant") === "inset"
              ? "inset"
              : "sidebar"
        }
      />
    </div>
  ) : (
    <App />
  ),
);
