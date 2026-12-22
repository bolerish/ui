import { colorVars, radiusVars, sizeVars, spacingVars } from "@bolerish/tokens/semantic.stylex";
import { Skeleton } from "@bolerish/ui/skeleton";
import { Stack } from "@bolerish/ui/stack";
import * as stylex from "@stylexjs/stylex";

const styles = stylex.create({
  frame: {
    borderColor: colorVars.strokeDefault,
    borderRadius: radiusVars.md,
    borderStyle: "dashed",
    borderWidth: sizeVars.stroke,
    padding: spacingVars.space2,
  },
  wide: { maxWidth: "100%", width: sizeVars.contentXs },
  box: { height: sizeVars.controlSm, width: sizeVars.controlSm },
  tall: { height: sizeVars.controlXl, width: sizeVars.controlSm },
  short: { minHeight: sizeVars.iconMd, width: sizeVars.controlSm },
});

function Boxes({ count }: { count: number }) {
  return Array.from({ length: count }, (_, index) => <Skeleton key={index} xstyle={styles.box} />);
}

function Heights() {
  return (
    <>
      <Skeleton xstyle={styles.tall} />
      <Skeleton xstyle={styles.short} />
      <Skeleton xstyle={styles.short} />
    </>
  );
}

export const propExamples = {
  align: {
    start: (
      <Stack align="start" gap="space2" xstyle={styles.frame}>
        <Heights />
      </Stack>
    ),
    center: (
      <Stack align="center" gap="space2" xstyle={styles.frame}>
        <Heights />
      </Stack>
    ),
    end: (
      <Stack align="end" gap="space2" xstyle={styles.frame}>
        <Heights />
      </Stack>
    ),
    stretch: (
      <Stack align="stretch" gap="space2" xstyle={styles.frame}>
        <Heights />
      </Stack>
    ),
  },
  columns: {
    2: (
      <Stack layout="grid" columns={2} gap="space2" xstyle={styles.frame}>
        <Boxes count={4} />
      </Stack>
    ),
    3: (
      <Stack layout="grid" columns={3} gap="space2" xstyle={styles.frame}>
        <Boxes count={6} />
      </Stack>
    ),
  },
  gap: {
    space1: (
      <Stack gap="space1" xstyle={styles.frame}>
        <Boxes count={3} />
      </Stack>
    ),
    space4: (
      <Stack gap="space4" xstyle={styles.frame}>
        <Boxes count={3} />
      </Stack>
    ),
    space8: (
      <Stack gap="space8" xstyle={styles.frame}>
        <Boxes count={3} />
      </Stack>
    ),
  },
  justify: {
    start: (
      <Stack justify="start" gap="space2" xstyle={[styles.frame, styles.wide]}>
        <Boxes count={2} />
      </Stack>
    ),
    center: (
      <Stack justify="center" gap="space2" xstyle={[styles.frame, styles.wide]}>
        <Boxes count={2} />
      </Stack>
    ),
    end: (
      <Stack justify="end" gap="space2" xstyle={[styles.frame, styles.wide]}>
        <Boxes count={2} />
      </Stack>
    ),
    between: (
      <Stack justify="between" gap="space2" xstyle={[styles.frame, styles.wide]}>
        <Boxes count={2} />
      </Stack>
    ),
  },
  layout: {
    row: (
      <Stack layout="row" gap="space2" xstyle={styles.frame}>
        <Boxes count={3} />
      </Stack>
    ),
    column: (
      <Stack layout="column" gap="space2" xstyle={styles.frame}>
        <Boxes count={3} />
      </Stack>
    ),
    grid: (
      <Stack layout="grid" columns={2} gap="space2" xstyle={styles.frame}>
        <Boxes count={4} />
      </Stack>
    ),
  },
  wrap: {
    false: (
      <Stack wrap={false} gap="space2" xstyle={[styles.frame, styles.wide]}>
        <Boxes count={8} />
      </Stack>
    ),
    true: (
      <Stack wrap gap="space2" xstyle={[styles.frame, styles.wide]}>
        <Boxes count={8} />
      </Stack>
    ),
  },
};
export default function Props() {
  return (
    /* @example-start */
    propExamples["layout"]["row"]
    /* @example-end */
  );
}
