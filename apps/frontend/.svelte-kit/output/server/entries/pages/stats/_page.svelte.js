import { f as ensure_array_like } from "../../../chunks/index.js";
import "../../../chunks/client.js";
import { C as Chart_no_axes_column } from "../../../chunks/chart-no-axes-column.js";
function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    $$renderer2.push(`<div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6"><div class="mb-8"><h1 class="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">`);
    Chart_no_axes_column($$renderer2, { class: "w-6 h-6 text-indigo-500" });
    $$renderer2.push(`<!----> <span>Library Analytics &amp; Insights</span></h1> <p class="text-xs sm:text-sm text-slate-400 mt-1">Real-time metrics calculated from Next.js REST API and SQLite streaming database.</p></div> `);
    {
      $$renderer2.push(`<!--[0--><div class="animate-pulse space-y-6"><div class="grid grid-cols-1 sm:grid-cols-4 gap-4"><!--[-->`);
      const each_array = ensure_array_like(Array(4));
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        each_array[$$index];
        $$renderer2.push(`<div class="h-28 bg-surface rounded-2xl"></div>`);
      }
      $$renderer2.push(`<!--]--></div></div>`);
    }
    $$renderer2.push(`<!--]--></div>`);
  });
}
export {
  _page as default
};
