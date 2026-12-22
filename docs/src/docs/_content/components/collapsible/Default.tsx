import {
  Collapsible,
  CollapsibleContent,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "@bolerish/ui/collapsible";
import { Item, ItemActions, ItemContent, ItemDescription, ItemTitle } from "@bolerish/ui/item";

export default function Default() {
  return (
    /* @example-start */
    <Collapsible defaultOpen>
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
    /* @example-end */
  );
}
