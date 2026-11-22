import { s as sanitize_props, a as spread_props, b as slot, f as escape_html, i as store_get, e as ensure_array_like, u as unsubscribe_stores } from "../../../chunks/index.js";
import { f as favoritesStore } from "../../../chunks/storage.js";
import { T as Trash_2, V as VideoCard } from "../../../chunks/VideoCard.js";
import { I as Icon } from "../../../chunks/Icon.js";
import { F as Film } from "../../../chunks/film.js";
function Bookmark($$renderer, $$props) {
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
      { "d": "m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" }
    ]
  ];
  Icon($$renderer, spread_props([
    { name: "bookmark" },
    $$sanitized_props,
    {
      /**
       * @component @name Bookmark
       * @description Lucide SVG icon component, renders SVG Element with children.
       *
       * @preview ![img](data:image/svg+xml;base64,PHN2ZyAgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIgogIHdpZHRoPSIyNCIKICBoZWlnaHQ9IjI0IgogIHZpZXdCb3g9IjAgMCAyNCAyNCIKICBmaWxsPSJub25lIgogIHN0cm9rZT0iIzAwMCIgc3R5bGU9ImJhY2tncm91bmQtY29sb3I6ICNmZmY7IGJvcmRlci1yYWRpdXM6IDJweCIKICBzdHJva2Utd2lkdGg9IjIiCiAgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIgogIHN0cm9rZS1saW5lam9pbj0icm91bmQiCj4KICA8cGF0aCBkPSJtMTkgMjEtNy00LTcgNFY1YTIgMiAwIDAgMSAyLTJoMTBhMiAyIDAgMCAxIDIgMnYxNnoiIC8+Cjwvc3ZnPgo=) - https://lucide.dev/icons/bookmark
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
    Bookmark($$renderer2, { class: "w-6 h-6 text-nexify-teal fill-current" });
    $$renderer2.push(`<!----> <span>My Watchlist</span></h1> <p class="text-xs sm:text-sm text-slate-400 mt-1">${escape_html(store_get($$store_subs ??= {}, "$favoritesStore", favoritesStore).length)} saved video${escape_html(store_get($$store_subs ??= {}, "$favoritesStore", favoritesStore).length === 1 ? "" : "s")} stored in portrait poster gallery.</p></div> `);
    if (store_get($$store_subs ??= {}, "$favoritesStore", favoritesStore).length > 0) {
      $$renderer2.push(`<!--[0--><button class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 border border-rose-500/20 transition-all">`);
      Trash_2($$renderer2, { class: "w-3.5 h-3.5" });
      $$renderer2.push(`<!----> <span>Clear Watchlist</span></button>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div> `);
    if (store_get($$store_subs ??= {}, "$favoritesStore", favoritesStore).length > 0) {
      $$renderer2.push(`<!--[0--><div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-4"><!--[-->`);
      const each_array = ensure_array_like(store_get($$store_subs ??= {}, "$favoritesStore", favoritesStore));
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let video = each_array[$$index];
        VideoCard($$renderer2, { video, layout: "portrait" });
      }
      $$renderer2.push(`<!--]--></div>`);
    } else {
      $$renderer2.push(`<!--[-1--><div class="glass-panel rounded-2xl p-12 text-center border border-white/10 my-8">`);
      Bookmark($$renderer2, { class: "w-12 h-12 text-slate-600 mx-auto mb-3" });
      $$renderer2.push(`<!----> <h3 class="text-lg font-bold text-white mb-2">Your watchlist is empty</h3> <p class="text-sm text-slate-400 max-w-sm mx-auto mb-6">Click the heart/bookmark icon on any video card to save it for quick access later.</p> <a href="/library" class="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-nexify-teal text-[#091118] text-sm font-bold hover:bg-nexify-hover transition-all shadow-teal-glow">`);
      Film($$renderer2, { class: "w-4 h-4" });
      $$renderer2.push(`<!----> <span>Browse Videos</span></a></div>`);
    }
    $$renderer2.push(`<!--]--></div>`);
    if ($$store_subs) unsubscribe_stores($$store_subs);
  });
}
export {
  _page as default
};
