import { f as ensure_array_like } from "../../chunks/index.js";
import "../../chunks/client.js";
import "../../chunks/storage.js";
function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    $$renderer2.push(`<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">`);
    {
      $$renderer2.push(`<!--[0--><div class="animate-pulse space-y-8"><div class="h-96 bg-surface rounded-2xl"></div> <div class="h-8 bg-surface w-48 rounded"></div> <div class="grid grid-cols-2 sm:grid-cols-4 gap-4"><!--[-->`);
      const each_array = ensure_array_like(Array(8));
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        each_array[$$index];
        $$renderer2.push(`<div class="aspect-video bg-surface rounded-xl"></div>`);
      }
      $$renderer2.push(`<!--]--></div></div>`);
    }
    $$renderer2.push(`<!--]--></div>`);
  });
}
export {
  _page as default
};
