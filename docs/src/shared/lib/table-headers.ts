import { Children, isValidElement, type ReactNode } from "react";

function textContent(children: ReactNode): string {
  return Children.toArray(children)
    .map((child) => {
      if (typeof child === "string" || typeof child === "number") return String(child);
      return isValidElement<{ children?: ReactNode }>(child)
        ? textContent(child.props.children)
        : "";
    })
    .join("");
}

function isTablePart(child: ReactNode, tag: "thead" | "tr") {
  if (!isValidElement(child)) return false;
  const type = child.type as string | { tag?: string };
  return type === tag || (typeof type === "function" && (type as { tag?: string }).tag === tag);
}

export function tableHeaders(children: ReactNode): string[] {
  const head = Children.toArray(children).find((child) => isTablePart(child, "thead"));
  if (!isValidElement<{ children?: ReactNode }>(head)) return [];
  const row = Children.toArray(head.props.children).find((child) => isTablePart(child, "tr"));
  if (!isValidElement<{ children?: ReactNode }>(row)) return [];
  return Children.toArray(row.props.children).filter(isValidElement).map(textContent);
}
