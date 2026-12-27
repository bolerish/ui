import { typo } from "@bolerish/tokens/semantic.stylex";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@bolerish/ui/accordion";
import * as stylex from "@stylexjs/stylex";
const layout = stylex.create({
  componentWidth: {
    fontSize: typo.fontSizeSm,
    lineHeight: typo.lineHeightNormal,
    maxWidth: "28rem",
    width: "100%",
  },
});
export default function OpenMultipleItems() {
  return (
    <div {...stylex.props(layout.componentWidth)}>
      {/* @example-start */}
      <Accordion defaultValue={["email", "push"]} multiple>
        <AccordionItem value="email">
          <AccordionTrigger>Email notifications</AccordionTrigger>
          <AccordionContent>
            Receive activity updates and weekly summaries by email.
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="push">
          <AccordionTrigger>Push notifications</AccordionTrigger>
          <AccordionContent>
            Receive deadline and comment notifications right away.
          </AccordionContent>
        </AccordionItem>
      </Accordion>
      {/* @example-end */}
    </div>
  );
}
