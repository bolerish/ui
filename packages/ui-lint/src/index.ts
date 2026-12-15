import type { TSESLint, TSESTree } from "@typescript-eslint/utils";
import type { ESLint, Rule } from "eslint";

import { colorLiterals } from "./color-literals.js";
import { isAllowedLiteral, policies, type Group, type Policy } from "./token-policy.js";

type Preset = Group | "components" | "recommended";
type PresetConfig = {
  name: string;
  plugins: Record<string, Omit<ESLint.Plugin, "configs">>;
  rules: Record<string, "warn">;
};
// Calls whose object argument holds style declarations (`style`) or token definitions (`definition`).
const stylexCalls = {
  create: "style",
  defineVars: "definition",
  defineConsts: "definition",
  createTheme: "definition",
} as const;
type StylexCall = keyof typeof stylexCalls;
type StyleSite = (typeof stylexCalls)[StylexCall];
type LiteralValue = { node: TSESTree.Node; value: string | number };

function propertyName(node: TSESTree.Property): string | null {
  if (!node.computed && node.key.type === "Identifier") return node.key.name;
  return node.key.type === "Literal" && typeof node.key.value === "string" ? node.key.value : null;
}

// StyleX conditions nest under the CSS property: default, ":hover", "@media ..." or a
// computed constant. Any other key (a style name such as `fill`, or a different
// property such as `minHeight`) ends the property context.
const conditionKey = /^(?:default$|[:@])/;

function styleProperty(
  node: TSESTree.Property,
  isProperty: (key: string) => boolean,
): string | null {
  for (let current = node; ;) {
    const key = propertyName(current);
    if (key !== null && isProperty(key)) return key;
    if (key !== null && !conditionKey.test(key)) return null;
    const parent = current.parent?.parent;
    if (parent?.type !== "Property") return null;
    current = parent;
  }
}

/** The token a definition value belongs to, skipping StyleX condition keys. */
function definitionName(node: TSESTree.Property): string {
  for (let current = node; ;) {
    const key = propertyName(current);
    const parent = current.parent?.parent;
    if ((key !== null && !conditionKey.test(key)) || parent?.type !== "Property")
      return key ?? "value";
    current = parent;
  }
}

function isStylexImport(
  identifier: TSESTree.Identifier,
  sourceCode: TSESLint.SourceCode,
  imported: "namespace" | StylexCall,
): boolean {
  for (
    let scope: TSESLint.Scope.Scope | null = sourceCode.getScope(identifier);
    scope;
    scope = scope.upper
  ) {
    const variable = scope.set.get(identifier.name);
    if (!variable) continue;
    return variable.defs.some((definition) => {
      if (
        definition.type !== "ImportBinding" ||
        definition.parent.type !== "ImportDeclaration" ||
        definition.parent.source.value !== "@stylexjs/stylex"
      )
        return false;
      const specifier = definition.node;
      return imported === "namespace"
        ? specifier.type === "ImportNamespaceSpecifier" ||
            specifier.type === "ImportDefaultSpecifier"
        : specifier.type === "ImportSpecifier" &&
            (specifier.imported.type === "Identifier"
              ? specifier.imported.name
              : specifier.imported.value) === imported;
    });
  }
  return false;
}

function stylexCall(
  node: TSESTree.CallExpression,
  sourceCode: TSESLint.SourceCode,
): StyleSite | null {
  const callee = node.callee;
  for (const name of Object.keys(stylexCalls) as StylexCall[]) {
    if (callee.type === "Identifier" && isStylexImport(callee, sourceCode, name))
      return stylexCalls[name];
    if (
      callee.type === "MemberExpression" &&
      !callee.computed &&
      callee.property.type === "Identifier" &&
      callee.property.name === name &&
      callee.object.type === "Identifier" &&
      isStylexImport(callee.object, sourceCode, "namespace")
    )
      return stylexCalls[name];
  }
  return null;
}

/** Where a property sits: a style declaration, a token definition, or neither. */
function styleSite(node: TSESTree.Property, sourceCode: TSESLint.SourceCode): StyleSite | null {
  for (let parent: TSESTree.Node | undefined = node.parent; parent; parent = parent.parent) {
    if (parent.type === "JSXAttribute")
      return parent.name.type === "JSXIdentifier" && parent.name.name === "style" ? "style" : null;
    if (parent.type === "CallExpression") return stylexCall(parent, sourceCode);
    if (
      parent.type === "VariableDeclarator" ||
      parent.type === "AssignmentExpression" ||
      parent.type === "FunctionDeclaration" ||
      parent.type === "ClassDeclaration" ||
      parent.type === "ClassExpression"
    )
      return null;
  }
  return null;
}

function literalValues(node: TSESTree.Node): LiteralValue[] {
  if (node.type === "Literal" && (typeof node.value === "string" || typeof node.value === "number"))
    return [{ node, value: node.value }];
  if (node.type === "TemplateLiteral" && node.expressions.length === 0) {
    const value = node.quasis[0].value.cooked;
    return value === null ? [] : [{ node, value }];
  }
  if (
    node.type === "UnaryExpression" &&
    (node.operator === "-" || node.operator === "+") &&
    node.argument.type === "Literal" &&
    typeof node.argument.value === "number"
  )
    return [{ node, value: node.operator === "-" ? -node.argument.value : node.argument.value }];
  if (node.type === "ConditionalExpression")
    return [...literalValues(node.consequent), ...literalValues(node.alternate)];
  if (node.type === "LogicalExpression")
    return [...literalValues(node.left), ...literalValues(node.right)];
  if (node.type === "ArrayExpression")
    return node.elements.flatMap((element) => (element ? literalValues(element) : []));
  if (
    node.type === "TSAsExpression" ||
    node.type === "TSSatisfiesExpression" ||
    node.type === "TSNonNullExpression"
  )
    return literalValues(node.expression);
  return [];
}

function createTokenRule(group: Group, policy: Policy): Rule.RuleModule {
  const properties = new Set(policy.properties);
  const shorthands = new Set(policy.shorthandProperties);
  const rule: TSESLint.RuleModule<"token", []> = {
    meta: {
      type: "suggestion",
      docs: {
        description: `Use Foundations ${group} tokens in custom UI`,
        url: `https://github.com/myjeong19/bolerish-ui/blob/main/docs/src/docs/_content/foundations/${group}/guidelines.md`,
      },
      schema: [],
      messages: {
        token:
          "When setting {{property}}, use {{tokens}} tokens instead of the literal {{value}}. See {{foundation}}.",
      },
    },
    defaultOptions: [],
    create(context) {
      return {
        Property(node) {
          const property = styleProperty(node, (key) => properties.has(key) || shorthands.has(key));
          if (property === null || styleSite(node, context.sourceCode) !== "style") return;
          for (const literal of literalValues(node.value)) {
            const value = String(literal.value).trim().toLowerCase();
            if (shorthands.has(property)) {
              // A shorthand mixes widths and styles with colors; only a color literal is a violation.
              if (colorLiterals(value, { allowOklch: false }).length === 0) continue;
            } else if (isAllowedLiteral(group, property, value)) continue;
            context.report({
              node: literal.node,
              messageId: "token",
              data: {
                tokens: policy.recommendations?.[property] ?? policy.tokens,
                property,
                value: context.sourceCode.getText(literal.node),
                foundation: policy.foundation,
              },
            });
          }
        },
      };
    },
  };
  // The engines share a runtime API; their JS/TS AST context types differ.
  return rule as unknown as Rule.RuleModule;
}

/** Token definitions and custom properties are the one place a color value is authored. */
function createColorFormatRule(): Rule.RuleModule {
  const rule: TSESLint.RuleModule<"format", []> = {
    meta: {
      type: "suggestion",
      docs: {
        description: "Author color definitions and custom properties in oklch()",
        url: "https://github.com/myjeong19/bolerish-ui/blob/main/docs/src/docs/_content/foundations/color/guidelines.md",
      },
      schema: [],
      messages: {
        format:
          "Define {{property}} with oklch() instead of {{value}}. Raw hex, rgb(), hsl() and named colors bypass the color tokens when read through var(). See /docs/foundations/color.",
      },
    },
    defaultOptions: [],
    create(context) {
      return {
        Property(node) {
          const site = styleSite(node, context.sourceCode);
          if (site === null) return;
          // Definitions hold colors under any key; style declarations only through `--*` properties.
          const property =
            site === "definition"
              ? definitionName(node)
              : styleProperty(node, (key) => key.startsWith("--"));
          if (property === null) return;
          for (const literal of literalValues(node.value)) {
            if (typeof literal.value !== "string") continue;
            const found = colorLiterals(literal.value, { allowOklch: true });
            if (found.length === 0) continue;
            context.report({
              node: literal.node,
              messageId: "format",
              data: { property, value: found.join(", ") },
            });
          }
        },
      };
    },
  };
  return rule as unknown as Rule.RuleModule;
}

const componentsByElement: Record<string, readonly string[]> = {
  button: ["Button"],
  input: ["Input"],
  'input type="checkbox"': ["Checkbox"],
  'input type="radio"': ["RadioGroup"],
  'input type="range"': ["Slider"],
  'input type="hidden"': [],
  textarea: ["Textarea"],
  select: ["NativeSelect", "Select"],
  a: ["Link"],
  label: ["Label"],
  hr: ["Separator"],
  kbd: ["Kbd"],
  h1: ["Heading"],
  h2: ["Heading"],
  h3: ["Heading"],
  h4: ["Heading"],
  h5: ["Heading"],
  h6: ["Heading"],
  p: ["Paragraph"],
  table: ["Table"],
  progress: ["Progress"],
};

function staticAttribute(node: TSESTree.JSXOpeningElement, name: string): string | null {
  for (const attribute of node.attributes) {
    if (
      attribute.type !== "JSXAttribute" ||
      attribute.name.type !== "JSXIdentifier" ||
      attribute.name.name !== name
    )
      continue;
    const value =
      attribute.value?.type === "JSXExpressionContainer"
        ? attribute.value.expression
        : attribute.value;
    return value?.type === "Literal" && typeof value.value === "string" ? value.value : null;
  }
  return null;
}

/**
 * An element that carries its own styling is deliberate composition, not a forgotten component.
 * Spreads of a call (`{...stylex.props(styles.row)}`) count; plain prop spreads do not.
 */
function hasOwnStyling(node: TSESTree.JSXOpeningElement): boolean {
  return node.attributes.some((attribute) =>
    attribute.type === "JSXSpreadAttribute"
      ? attribute.argument.type === "CallExpression"
      : attribute.name.type === "JSXIdentifier" &&
        ["style", "className", "class"].includes(attribute.name.name),
  );
}

function isRenderTarget(node: TSESTree.JSXOpeningElement): boolean {
  const attribute = node.parent.parent?.parent;
  return (
    attribute?.type === "JSXAttribute" &&
    attribute.name.type === "JSXIdentifier" &&
    attribute.name.name === "render"
  );
}

const preferComponents: TSESLint.RuleModule<"component", []> = {
  meta: {
    type: "suggestion",
    docs: {
      description: "Use @bolerish/ui components instead of raw elements they already implement",
      url: "https://github.com/myjeong19/bolerish-ui/blob/main/packages/ui-lint/README.md#rules",
    },
    schema: [],
    messages: {
      component: "Use {{components}} from @bolerish/ui instead of a raw <{{element}}>.",
    },
  },
  defaultOptions: [],
  create(context) {
    return {
      JSXOpeningElement(node) {
        if (node.name.type !== "JSXIdentifier" || isRenderTarget(node) || hasOwnStyling(node))
          return;
        const type = node.name.name === "input" ? staticAttribute(node, "type") : null;
        const element = [type && `input type="${type.toLowerCase()}"`, node.name.name].find(
          (key) => key && Object.hasOwn(componentsByElement, key),
        );
        if (!element || componentsByElement[element].length === 0) return;
        const components = componentsByElement[element];
        context.report({
          node: node.name,
          messageId: "component",
          data: {
            components: components.map((component) => `<${component}>`).join(" or "),
            element,
          },
        });
      },
    };
  },
};

const groups: Group[] = ["color", "typography", "spacing", "radius"];
const rules: Record<string, Rule.RuleModule> = {
  ...Object.fromEntries(
    groups.map((group) => [`${group}-tokens`, createTokenRule(group, policies[group])]),
  ),
  "color-format": createColorFormatRule(),
  // The engines share a runtime API; their JS/TS AST context types differ.
  "prefer-components": preferComponents as unknown as Rule.RuleModule,
};
const presets: Record<Preset, string[]> = {
  recommended: Object.keys(rules),
  color: ["color-tokens", "color-format"],
  typography: ["typography-tokens"],
  spacing: ["spacing-tokens"],
  radius: ["radius-tokens"],
  components: ["prefer-components"],
};
const plugin = {
  meta: { name: "@bolerish/ui-lint" },
  rules,
  configs: {} as Record<Preset, PresetConfig>,
};
for (const [preset, names] of Object.entries(presets) as [Preset, string[]][]) {
  plugin.configs[preset] = {
    name: `bolerish-ui/${preset}`,
    plugins: { "bolerish-ui": plugin },
    rules: Object.fromEntries(names.map((name) => [`bolerish-ui/${name}`, "warn"] as const)),
  };
}
export default plugin;
