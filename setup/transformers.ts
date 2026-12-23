import { defineTransformersSetup } from "@slidev/types";
import { parse, NodeTypes, type TemplateChildNode } from "@vue/compiler-dom";
import { settings, element, type Options } from "../src/options.ts";

const kinds = ["BuyButton", "Checkout", "DeadlineTimer"];
export function validate(html: string, config: ReturnType<typeof settings>) {
  if (!/<plandalf/i.test(html)) return;
  function visit(node: TemplateChildNode) {
    if (node.type !== NodeTypes.ELEMENT) return;
    const kind = kinds.find(
      (k) =>
        "plandalf" + k.toLowerCase() ===
        node.tag.replaceAll("-", "").toLowerCase(),
    );
    if (kind) {
      const props: Record<string, unknown> = Object.create(null);
      for (const prop of node.props) {
        if (prop.type !== NodeTypes.ATTRIBUTE)
          throw Error("Plandalf uses literal attributes in slides");
        props[prop.name === "class-name" ? "className" : prop.name] =
          prop.value?.content;
      }
      element(kind, props, config, "Plandalf " + kind);
    }
    node.children.forEach(visit);
  }
  // Markdown can pass opening and closing tags as separate tokens.
  parse(html, { onError: () => {} }).children.forEach(visit);
}
export default defineTransformersSetup(() => ({
  markdown: [
    (md, options, { target }) => {
      if (target !== "slide" || options.mode !== "build") return;
      const config = settings(options.data.headmatter.plandalf as Options);
      md.core.ruler.push("plandalf", (state) => {
        for (const token of state.tokens) {
          if (token.type === "html_block" || token.type === "html_inline")
            validate(token.content, config);
          for (const child of token.children ?? [])
            if (child.type === "html_inline") validate(child.content, config);
        }
      });
    },
  ],
}));
