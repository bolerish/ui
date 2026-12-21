import { Avatar, AvatarFallback } from "@bolerish/ui/avatar";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@bolerish/ui/hover-card";
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@bolerish/ui/item";
export default function Default() {
  return (
    /* @example-start */
    <HoverCard>
      <HoverCardTrigger href="#">@bolerish</HoverCardTrigger>
      <HoverCardContent align="start">
        <ItemGroup>
          <Item size="xs">
            <ItemMedia variant="avatar">
              <Avatar>
                <AvatarFallback>CA</AvatarFallback>
              </Avatar>
            </ItemMedia>
            <ItemTitle>@bolerish/ui</ItemTitle>
          </Item>
          <Item size="xs">
            <ItemContent>
              <ItemDescription>
                A calm, consistent design system for product experiences
              </ItemDescription>
            </ItemContent>
          </Item>
        </ItemGroup>
      </HoverCardContent>
    </HoverCard>
    /* @example-end */
  );
}
