import { readdirSync, existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import mdx from "@mdx-js/rollup";
import stylex from "@stylexjs/unplugin/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import reactCompiler from "babel-plugin-react-compiler";
import { format } from "oxfmt";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import { defineConfig } from "vite";

import { compactEmptyJsx } from "./scripts/compact-empty-jsx.ts";
import { documentHeadings } from "./scripts/document-headings.ts";
import { propCaptions } from "./scripts/prop-captions.ts";
import {
  layerStylexVariables,
  layerDevelopmentStylexVariables,
} from "./scripts/stylex-variables.ts";
import { getExampleSource } from "./src/docs/_ui/example-source.ts";

const markdownDependencies = ["react-markdown", "rehype-slug", "remark-gfm"];

const pages = ["/", "/ko"];
for (const section of ["guides", "components", "foundations", "api"]) {
  const directory = new URL(`./src/docs/_content/${section}/`, import.meta.url);
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (
      section === "guides"
        ? entry.name.endsWith(".mdx")
        : entry.isDirectory() && existsSync(new URL(`${entry.name}/docs.mdx`, directory))
    ) {
      const path =
        section === "guides"
          ? `/docs/${entry.name.slice(0, -4)}`
          : `/docs/${section}/${entry.name}`;
      pages.push(path, `${path}/ko`);
    }
    if (entry.isDirectory() && section !== "guides") {
      for (const file of readdirSync(new URL(`${entry.name}/`, directory))) {
        if (
          section === "foundations"
            ? file.endsWith("Example.tsx")
            : file.endsWith(".tsx") &&
              file !== "Props.tsx" &&
              !(entry.name === "sidebar" && file !== "Default.tsx")
        )
          pages.push(`/preview/${entry.name}--${file.slice(0, -4)}`);
      }
    }
  }
}

export default defineConfig({
  server: { host: "0.0.0.0", port: 3000 },
  preview: { host: "127.0.0.1" },
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
    dedupe: ["react", "react-dom", "@stylexjs/stylex"],
  },
  // Discover MDX-only imports before requests; SSR optimizer reloads can split React instances.
  optimizeDeps: { include: markdownDependencies },
  ssr: {
    optimizeDeps: {
      include: [
        "react",
        "react/jsx-runtime",
        "react/jsx-dev-runtime",
        "react-dom/server",
        ...markdownDependencies,
      ],
    },
  },
  plugins: [
    {
      name: "format-sidebar-example-source",
      enforce: "pre",
      async load(id) {
        if (!id.endsWith("/components/sidebar/Default.tsx?raw")) return;
        const source = readFileSync(id.slice(0, -4), "utf8");
        const result = await format(
          "sidebar-example.tsx",
          compactEmptyJsx(getExampleSource(source)),
        );
        if (result.errors.length)
          throw new Error(result.errors.map((error) => error.message).join("\n"));
        return `export default ${JSON.stringify(result.code)};`;
      },
    },
    {
      ...mdx({
        include: /\.mdx$/,
        exclude: /\?raw/,
        providerImportSource: "@mdx-js/react",
        remarkPlugins: [remarkGfm],
        rehypePlugins: [rehypeSlug, documentHeadings, propCaptions],
      }),
      enforce: "pre",
    },
    layerDevelopmentStylexVariables(),
    // Keep shell media rules above shared component atoms in the cascade.
    stylex({ useCSSLayers: true, babelConfig: { plugins: [reactCompiler] } } as Parameters<
      typeof stylex
    >[0]),
    layerStylexVariables(),
    tanstackStart({
      router: {
        // Keep SSG route views available when native navigation cancels chunk requests.
        // MDX documents and examples retain their separate dynamic imports.
        codeSplittingOptions: { defaultBehavior: [["errorComponent"], ["notFoundComponent"]] },
        entry: "./index.tsx",
        routesDirectory: ".",
        generatedRouteTree: "routeTree.gen.ts",
        indexToken: "page",
        routeFileIgnorePattern:
          "(^|/)(_ui|_api|_model|_lib|_content|_config|_shared|shared)(/|$)|(^|/)(index[.]tsx|layout[.]tsx|not-found[.]tsx|routeTree[.]gen[.]ts)$|[.](test|spec)[.]",
        virtualRouteConfig: {
          type: "root",
          file: "__root.tsx",
          children: [
            { type: "physical", directory: ".", pathPrefix: "" },
            { type: "route", path: "/404/", file: "not-found.tsx" },
          ],
        },
      },
      prerender: {
        enabled: true,
        autoStaticPathsDiscovery: false,
        crawlLinks: false,
        concurrency: 4,
        failOnError: true,
      },
      pages: [
        ...pages.map((path) => ({ path })),
        { path: "/404", prerender: { autoSubfolderIndex: false } },
      ],
    }),
    react({ include: /\.[jt]sx?$|\.mdx$/ }),
  ],
});
