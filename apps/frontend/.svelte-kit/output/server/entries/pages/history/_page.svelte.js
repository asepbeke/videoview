import { s as sanitize_props, a as spread_props, b as slot, i as store_get, e as ensure_array_like, u as unsubscribe_stores } from "../../../chunks/index.js";
import { h as historyStore } from "../../../chunks/storage.js";
import { T as Trash_2, V as VideoCard } from "../../../chunks/VideoCard.js";
import { I as Icon } from "../../../chunks/Icon.js";
import { C as Clock } from "../../../chunks/clock.js";
import { F as Film } from "../../../chunks/film.js";
function History($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  /**
   * @license lucide-svelte v0.475.0 - ISC
   *
   * ISC License
   *
   * Copyright (c) for portions of Lucide are held by Cole Bemis 2013-2022 as part of Feather (MIT). All other copyright (c) for Lucide are held by Lucide Contributors 2022.
   *
   * Permission to use, copy, modify, and/or distribute this software for any
   * purpose with or without fee is hereby granted, provided that the above
   * copyright notice and this permission notice appear in all copies.
   *
   * THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
   * WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
   * MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
   * ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
   * WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
   * ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
   * OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.
   *
   */
  const iconNode = [
    [
      "path",
      { "d": "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" }
    ],
    ["path", { "d": "M3 3v5h5" }],
    ["path", { "d": "M12 7v5l4 2" }]
  ];
  Icon($$renderer, spread_props([
    { name: "history" },
    $$sanitized_props,
    {
      /**
       * @component @name History
       * @description Lucide SVG icon component, renders SVG Element with children.
       *
       * @preview ![img](data:image/svg+xml;base64,PHN2ZyAgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIgogIHdpZHRoPSIyNCIKICBoZWlnaHQ9IjI0IgogIHZpZXdCb3g9IjAgMCAyNCAyNCIKICBmaWxsPSJub25lIgogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCIKICBzdHJva2Utd2lkdGg9IjIiCiAgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIgogIHN0cm9rZS1saW5lam9pbj0icm91bmQiCj4KICA8cGF0aCBkPSJNMyAxMmE5IDkgMCAxIDAgOS05IDkuNzUgOS43NSAwIDAgMC02Ljc0IDIuNzRMMyA4IiAvPgogIDxwYXRoIGQ9Ik0zIDN2NWg1IiAvPgogIDxwYXRoIGQ9Ik0xMiA3djVsNCAyIiAvPgo8L3N2Zz4K) - https://lucide.dev/icons/history
       * @see https://lucide.dev/guide/packages/lucide-svelte - Documentation
       *
       * @param {Object} props - Lucide icons props and any valid SVG attribute
       * @returns {FunctionalComponent} Svelte component
       *
       */
      iconNode,
      children: ($$renderer2) => {
        $$renderer2.push(`<!--[-->`);
        slot($$renderer2, $$props, "default", {});
        $$renderer2.push(`<!--]-->`);
      },
      $$slots: { default: true }
    }
  ]));
}
function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    var $$store_subs;
    $$renderer2.push(`<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6"><div class="flex items-center justify-between mb-8"><div><h1 class="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">`);
    History($$renderer2, { class: "w-6 h-6 text-nexify-teal" });
    $$renderer2.push(`<!----> <span>Watch History</span></h1> <p class="text-xs sm:text-sm text-slate-400 mt-1">Videos you have watched or previewed recently in portrait poster gallery.</p></div> `);
    if (store_get($$store_subs ??= {}, "$historyStore", historyStore).length > 0) {
      $$renderer2.push(`<!--[0--><button class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 border border-rose-500/20 transition-all">`);
      Trash_2($$renderer2, { class: "w-3.5 h-3.5" });
      $$renderer2.push(`<!----> <span>Clear History</span></button>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div> `);
    if (store_get($$store_subs ??= {}, "$historyStore", historyStore).length > 0) {
      $$renderer2.push(`<!--[0--><div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-4"><!--[-->`);
      const each_array = ensure_array_like(store_get($$store_subs ??= {}, "$historyStore", historyStore));
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let video = each_array[$$index];
        VideoCard($$renderer2, { video, layout: "portrait" });
      }
      $$renderer2.push(`<!--]--></div>`);
    } else {
      $$renderer2.push(`<!--[-1--><div class="glass-panel rounded-2xl p-12 text-center border border-white/10 my-8">`);
      Clock($$renderer2, { class: "w-12 h-12 text-slate-600 mx-auto mb-3" });
      $$renderer2.push(`<!----> <h3 class="text-lg font-bold text-white mb-2">No watch history yet</h3> <p class="text-sm text-slate-400 max-w-sm mx-auto mb-6">Videos you open and play will automatically appear here so you can easily resume watching.</p> <a href="/library" class="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-nexify-teal text-[#091118] text-sm font-bold hover:bg-nexify-hover transition-all shadow-teal-glow">`);
      Film($$renderer2, { class: "w-4 h-4" });
      $$renderer2.push(`<!----> <span>Start Watching</span></a></div>`);
    }
    $$renderer2.push(`<!--]--></div>`);
    if ($$store_subs) unsubscribe_stores($$store_subs);
  });
}
export {
  _page as default
};
