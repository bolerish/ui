import { Badge } from "@bolerish/ui/badge";
import { Card, CardDescription, CardHeader, CardTitle } from "@bolerish/ui/card";
import { Paragraph } from "@bolerish/ui/paragraph";
import { Stack } from "@bolerish/ui/stack";

export default function Layouts() {
  return (
    /* @example-start */
    <Stack layout="column" gap="sectionGap">
      <Stack gap="inlineGap" align="center">
        <Badge>Active</Badge>
        <Paragraph variant="description">Updated 5 minutes ago</Paragraph>
      </Stack>
      <Stack layout="grid" columns={3} gap="space4">
        <Card>
          <CardHeader>
            <CardDescription>Projects</CardDescription>
            <CardTitle>12</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Members</CardDescription>
            <CardTitle>8</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Storage</CardDescription>
            <CardTitle>4.2 GB</CardTitle>
          </CardHeader>
        </Card>
      </Stack>
      <Stack layout="column" gap="textGap">
        <Paragraph>Weekly summary</Paragraph>
        <Paragraph variant="description">Sent every Monday to workspace owners.</Paragraph>
      </Stack>
    </Stack>
    /* @example-end */
  );
}
