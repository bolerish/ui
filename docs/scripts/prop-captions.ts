type Node = {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: Node[];
};

const text = (node: Node): string => node.value ?? node.children?.map(text).join("") ?? "";
const elements = (node: Node | undefined, tagName: string) =>
  node?.children?.filter((child) => child.tagName === tagName) ?? [];

export function jsxAttribute(prop: string, value: string): [string, string] | [string] {
  if (value === "true") return [prop];
  if (/^(false|null|-?\d[\d\s./*+-]*|\[.*\])$/.test(value)) return [`${prop}=`, `{${value}}`];
  return [`${prop}=`, `"${value}"`];
}

export function propCaptions() {
  return (tree: Node, file?: { path?: string }) => {
    function visit(parent: Node) {
      let prop: string | undefined;
      for (const node of parent.children ?? []) {
        if (/^h[12]$/.test(node.tagName ?? "")) prop = undefined;
        if (node.tagName === "h3") prop = text(node).trim();
        if (node.tagName === "table" && isValuePreviewTable(node)) {
          if (!prop) throw new Error(`Value | Preview table without a prop heading: ${file?.path}`);
          captionValues(node, prop);
        }
        visit(node);
      }
    }
    visit(tree);
  };
}

function isValuePreviewTable(table: Node) {
  const row = elements(elements(table, "thead")[0], "tr")[0];
  return elements(row, "th").map(text).join("|") === "Value|Preview";
}

function captionValues(table: Node, prop: string) {
  for (const row of elements(elements(table, "tbody")[0], "tr")) {
    const code = elements(elements(row, "td")[0], "code")[0];
    if (!code) continue;
    const [name, value] = jsxAttribute(prop, text(code));
    code.children = [{ type: "text", value: name }];
    if (value)
      code.children.push(
        { type: "element", tagName: "wbr", properties: {}, children: [] },
        { type: "text", value },
      );
  }
}
