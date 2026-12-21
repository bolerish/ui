import { spacingVars } from "@bolerish/tokens/semantic.stylex";
import { Button } from "@bolerish/ui/button";
import {
  Drawer,
  DrawerTrigger,
  DrawerContent,
  DrawerTitle,
  DrawerDescription,
  DrawerClose,
} from "@bolerish/ui/drawer";
import * as stylex from "@stylexjs/stylex";

const layout = stylex.create({
  row: { alignItems: "center", display: "flex", flexWrap: "wrap", gap: spacingVars.space3 },
});

function ModalExample({ modal }: { modal: boolean | "trap-focus" }) {
  return (
    <div {...stylex.props(layout.row)}>
      <Drawer modal={modal}>
        <DrawerTrigger render={<Button variant="outline">Open drawer</Button>} />
        <DrawerContent>
          <DrawerTitle>modal={String(modal)}</DrawerTitle>
          <DrawerDescription>Try pressing the page button behind this drawer.</DrawerDescription>
          <DrawerClose render={<Button>Done</Button>} />
        </DrawerContent>
      </Drawer>
      <Button variant="ghost">Page button</Button>
    </div>
  );
}

function OverlayExample({ overlay }: { overlay: "visible" | "transparent" | "none" }) {
  return (
    <div {...stylex.props(layout.row)}>
      <Drawer overlay={overlay}>
        <DrawerTrigger render={<Button variant="outline">Open drawer</Button>} />
        <DrawerContent>
          <DrawerTitle>overlay="{overlay}"</DrawerTitle>
          <DrawerDescription>Look at the page behind this drawer.</DrawerDescription>
          <DrawerClose render={<Button>Done</Button>} />
        </DrawerContent>
      </Drawer>
      <Button variant="ghost">Page button</Button>
    </div>
  );
}

export const propExamples = {
  modal: {
    false: <ModalExample modal={false} />,
    true: <ModalExample modal={true} />,
    "trap-focus": <ModalExample modal="trap-focus" />,
  },
  overlay: {
    visible: <OverlayExample overlay="visible" />,
    transparent: <OverlayExample overlay="transparent" />,
    none: <OverlayExample overlay="none" />,
  },
  showSwipeHandle: {
    false: (
      <Drawer showSwipeHandle={false}>
        <DrawerTrigger render={<Button variant="secondary">Open drawer</Button>} />
        <DrawerContent>
          <DrawerTitle>Project details</DrawerTitle>
          <DrawerDescription>Edit your project.</DrawerDescription>
          <DrawerClose render={<Button>Done</Button>} />
        </DrawerContent>
      </Drawer>
    ),
    true: (
      <Drawer showSwipeHandle={true}>
        <DrawerTrigger render={<Button variant="secondary">Open drawer</Button>} />
        <DrawerContent>
          <DrawerTitle>Project details</DrawerTitle>
          <DrawerDescription>Edit your project.</DrawerDescription>
          <DrawerClose render={<Button>Done</Button>} />
        </DrawerContent>
      </Drawer>
    ),
  },
  swipeDirection: {
    up: (
      <Drawer swipeDirection="up">
        <DrawerTrigger render={<Button variant="secondary">Open drawer</Button>} />
        <DrawerContent>
          <DrawerTitle>Project details</DrawerTitle>
          <DrawerDescription>Edit your project.</DrawerDescription>
          <DrawerClose render={<Button>Done</Button>} />
        </DrawerContent>
      </Drawer>
    ),
    down: (
      <Drawer swipeDirection="down">
        <DrawerTrigger render={<Button variant="secondary">Open drawer</Button>} />
        <DrawerContent>
          <DrawerTitle>Project details</DrawerTitle>
          <DrawerDescription>Edit your project.</DrawerDescription>
          <DrawerClose render={<Button>Done</Button>} />
        </DrawerContent>
      </Drawer>
    ),
    left: (
      <Drawer swipeDirection="left">
        <DrawerTrigger render={<Button variant="secondary">Open drawer</Button>} />
        <DrawerContent>
          <DrawerTitle>Project details</DrawerTitle>
          <DrawerDescription>Edit your project.</DrawerDescription>
          <DrawerClose render={<Button>Done</Button>} />
        </DrawerContent>
      </Drawer>
    ),
    right: (
      <Drawer swipeDirection="right">
        <DrawerTrigger render={<Button variant="secondary">Open drawer</Button>} />
        <DrawerContent>
          <DrawerTitle>Project details</DrawerTitle>
          <DrawerDescription>Edit your project.</DrawerDescription>
          <DrawerClose render={<Button>Done</Button>} />
        </DrawerContent>
      </Drawer>
    ),
  },
};
export default function Props() {
  return (
    /* @example-start */
    propExamples["modal"]["false"]
    /* @example-end */
  );
}
