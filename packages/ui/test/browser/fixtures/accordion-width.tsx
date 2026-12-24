import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../../../dist/accordion.js";

export default function AccordionWidth() {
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
}
