import { defineComponent, h, ref, watchEffect } from "vue";
import {
  useSlideContext,
  useIsSlideActive,
  lockShortcuts,
  useNav,
  slideHeight,
} from "@slidev/client";
import { showOverview } from "@slidev/client/state/storage.ts";
import { settings, element, type Options } from "./options";
import { load, playable, protect } from "./runtime";

export function component(kind: string) {
  return defineComponent({
    name: "Plandalf" + kind,
    inheritAttrs: false,
    setup(_, { attrs }) {
      const { $renderContext, $slidev } = useSlideContext();
      const active = useIsSlideActive();
      const { isPlaying, isPrintMode } = useNav();
      const target = ref<HTMLElement>();
      watchEffect(
        (cleanup) => {
          if (!target.value) return;
          cleanup(protect(target.value, lockShortcuts));
          load(
            settings(($slidev.configs as { plandalf?: Options }).plandalf).src,
          );
        },
        { flush: "post" },
      );
      return () => {
        try {
          const config = settings(
            ($slidev.configs as { plandalf?: Options }).plandalf,
          );
          const input = { ...attrs };
          if ("class-name" in input) {
            input.className = input["class-name"];
            delete input["class-name"];
          }
          const [tag, props, label, align] = element(
            kind,
            input,
            config,
            "Plandalf",
          );
          const live = playable(
            active.value,
            $renderContext.value,
            isPlaying.value,
            isPrintMode.value,
            showOverview.value,
          );
          const stop = (e: Event) => e.stopPropagation();
          const events = {
            onClick: stop,
            onPointerdown: stop,
            onKeydown: stop,
            onTouchstart: stop,
          };
          const node = live
            ? h(
                tag,
                {
                  ...props,
                  ...events,
                  key: JSON.stringify(props),
                  ref: target,
                },
                label,
              )
            : label
              ? h(
                  "button",
                  {
                    key: "preview",
                    type: "button",
                    disabled: true,
                    style: props.style,
                    class: props.class,
                  },
                  label,
                )
              : null;
          if (kind === "Checkout" && live)
            return h(
              "div",
              {
                style: {
                  maxHeight: slideHeight.value * 0.65 + "px",
                  overflow: "auto",
                  overscrollBehavior: "contain",
                },
                onWheel: stop,
              },
              [node],
            );
          return label
            ? h("div", { style: { margin: "1em 0", textAlign: align } }, [node])
            : node;
        } catch (e) {
          return h("span", { role: "alert" }, (e as Error).message);
        }
      };
    },
  });
}
