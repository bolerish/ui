import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@bolerish/ui/accordion";
import * as stylex from "@stylexjs/stylex";

const layout = stylex.create({
  componentWidth: { maxWidth: "28rem", width: "100%" },
});

export default function Default() {
  return (
    <div {...stylex.props(layout.componentWidth)}>
      {/* @example-start */}
      <Accordion defaultValue={["shipping"]}>
        <AccordionItem value="shipping">
          <AccordionTrigger>How long does delivery take?</AccordionTrigger>
          <AccordionContent>Standard delivery takes 2–3 business days.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="returns">
          <AccordionTrigger>How do I request a return?</AccordionTrigger>
          <AccordionContent>Select an item and reason from your order history.</AccordionContent>
        </AccordionItem>
      </Accordion>
      {/* @example-end */}
    </div>
  );
}
