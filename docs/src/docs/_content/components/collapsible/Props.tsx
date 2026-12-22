import {
  Collapsible,
  CollapsibleContent,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "@bolerish/ui/collapsible";
import { Item, ItemActions, ItemContent, ItemDescription, ItemTitle } from "@bolerish/ui/item";
import type { ComponentProps } from "react";

// Same order card as the Default example so every value is judged on real content.
function Order(props: ComponentProps<typeof Collapsible>) {
  return (
    <Collapsible {...props}>
      <Item variant="outline">
        <ItemContent>
          <ItemTitle>Order #4189</ItemTitle>
          <ItemDescription>Shipped</ItemDescription>
        </ItemContent>
        <ItemActions>
          <CollapsibleTrigger aria-label="Toggle order details" />
        </ItemActions>
      </Item>
      <CollapsiblePanel>
        <CollapsibleContent>
          <Item variant="outline">
            <ItemContent>
              <ItemTitle>Shipping address</ItemTitle>
              <ItemDescription>100 Market St, San Francisco</ItemDescription>
            </ItemContent>
          </Item>
          <Item variant="outline">
            <ItemContent>
              <ItemTitle>Items</ItemTitle>
              <ItemDescription>2× Studio Headphones</ItemDescription>
            </ItemContent>
          </Item>
        </CollapsibleContent>
      </CollapsiblePanel>
    </Collapsible>
  );
}

export const propExamples = {
  defaultOpen: {
    false: <Order defaultOpen={false} />,
    true: <Order defaultOpen={true} />,
  },
  disabled: {
    false: <Order disabled={false} />,
    true: <Order disabled={true} />,
  },
};
export default function Props() {
  return (
    /* @example-start */
    propExamples["defaultOpen"]["false"]
    /* @example-end */
  );
}
