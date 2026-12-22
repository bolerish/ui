import { Button } from "@bolerish/ui/button";
import { Heading } from "@bolerish/ui/heading";
import { Paragraph } from "@bolerish/ui/paragraph";
import { Stack } from "@bolerish/ui/stack";

export default function Default() {
  return (
    /* @example-start */
    <Stack layout="column" gap="space4" align="start">
      <Stack layout="column" gap="textGap">
        <Heading level={3} size="subsection">
          Invite teammates
        </Heading>
        <Paragraph variant="description">They can view and edit every project.</Paragraph>
      </Stack>
      <Stack gap="inlineGap">
        <Button variant="outline">Copy link</Button>
        <Button>Send invite</Button>
      </Stack>
    </Stack>
    /* @example-end */
  );
}
