import { Button } from "@bolerish/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@bolerish/ui/card";
import { Heading } from "@bolerish/ui/heading";
import { Stack } from "@bolerish/ui/stack";

export default function Alignment() {
  return (
    /* @example-start */
    <Stack layout="column" gap="space6">
      <Stack align="center" justify="between" gap="space4">
        <Heading level={3} size="subsection">
          Plans
        </Heading>
        <Button size="sm" variant="outline">
          Compare
        </Button>
      </Stack>
      <Stack gap="space4">
        <Card>
          <CardHeader>
            <CardTitle>Free</CardTitle>
            <CardDescription>For personal projects.</CardDescription>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Team</CardTitle>
            <CardDescription>
              Shared projects, roles and a billing history for everyone.
            </CardDescription>
          </CardHeader>
        </Card>
      </Stack>
    </Stack>
    /* @example-end */
  );
}
