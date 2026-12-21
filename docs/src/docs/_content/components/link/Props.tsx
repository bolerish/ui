import { Link } from "@bolerish/ui/link";

export const propExamples = {
  arrow: {
    false: (
      <Link href="#" arrow={false}>
        Project details
      </Link>
    ),
    true: (
      <Link href="#" arrow>
        Project details
      </Link>
    ),
  },
  variant: {
    current: (
      <Link href="#" variant="current">
        Project details
      </Link>
    ),
    inline: (
      <Link href="#" variant="inline">
        Project details
      </Link>
    ),
    plain: (
      <Link href="#" variant="plain">
        Project details
      </Link>
    ),
  },
};
export default function Props() {
  return (
    /* @example-start */
    propExamples["variant"]["current"]
    /* @example-end */
  );
}
