import { spacingVars } from "@bolerish/tokens/semantic.stylex";
import { Button } from "@bolerish/ui/button";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "@bolerish/ui/dialog";
import * as stylex from "@stylexjs/stylex";

const layout = stylex.create({
  row: { alignItems: "center", display: "flex", flexWrap: "wrap", gap: spacingVars.space3 },
});

function ModalExample({ modal }: { modal: boolean | "trap-focus" }) {
  return (
    <div {...stylex.props(layout.row)}>
      <Dialog modal={modal}>
        <DialogTrigger render={<Button variant="outline">Open dialog</Button>} />
        <DialogContent>
          <DialogTitle>modal={String(modal)}</DialogTitle>
          <DialogDescription>Try pressing the page button behind this dialog.</DialogDescription>
          <DialogClose render={<Button>Done</Button>} />
        </DialogContent>
      </Dialog>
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
  showCloseButton: {
    false: (
      <Dialog>
        <DialogTrigger render={<Button variant="secondary">Open dialog</Button>} />
        <DialogContent showCloseButton={false}>
          <DialogTitle>Project details</DialogTitle>
          <DialogDescription>Edit your project.</DialogDescription>
          <DialogClose render={<Button>Done</Button>} />
        </DialogContent>
      </Dialog>
    ),
    true: (
      <Dialog>
        <DialogTrigger render={<Button variant="secondary">Open dialog</Button>} />
        <DialogContent showCloseButton={true}>
          <DialogTitle>Project details</DialogTitle>
          <DialogDescription>Edit your project.</DialogDescription>
          <DialogClose render={<Button>Done</Button>} />
        </DialogContent>
      </Dialog>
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
