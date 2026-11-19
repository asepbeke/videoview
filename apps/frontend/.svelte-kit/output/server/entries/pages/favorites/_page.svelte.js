import { e as escape_html, c as store_get, f as ensure_array_like, u as unsubscribe_stores } from "../../../chunks/index.js";
import { f as favoritesStore } from "../../../chunks/storage.js";
import { T as Trash_2, V as VideoCard } from "../../../chunks/VideoCard.js";
import { B as Bookmark } from "../../../chunks/bookmark.js";
import { F as Film } from "../../../chunks/film.js";
function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    var $$store_subs;
    $$renderer2.push(`<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6"><div class="flex items-center justify-between mb-8"><div><h1 class="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">`);
    Bookmark($$renderer2, { class: "w-6 h-6 text-indigo-500 fill-current" });
    $$renderer2.push(`<!----> <span>My Watchlist</span></h1> <p class="text-xs sm:text-sm text-slate-400 mt-1">${escape_html(store_get($$store_subs ??= {}, "$favoritesStore", favoritesStore).length)} saved video${escape_html(store_get($$store_subs ??= {}, "$favoritesStore", favoritesStore).length === 1 ? "" : "s")} stored in local browser state.</p></div> `);
    if (store_get($$store_subs ??= {}, "$favoritesStore", favoritesStore).length > 0) {
      $$renderer2.push(`<!--[0--><button class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 border border-rose-500/20 transition-all">`);
      Trash_2($$renderer2, { class: "w-3.5 h-3.5" });
      $$renderer2.push(`<!----> <span>Clear Watchlist</span></button>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div> `);
    if (store_get($$store_subs ??= {}, "$favoritesStore", favoritesStore).length > 0) {
      $$renderer2.push(`<!--[0--><div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4"><!--[-->`);
      const each_array = ensure_array_like(store_get($$store_subs ??= {}, "$favoritesStore", favoritesStore));
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let video = each_array[$$index];
        VideoCard($$renderer2, { video });
      }
      $$renderer2.push(`<!--]--></div>`);
    } else {
      $$renderer2.push(`<!--[-1--><div class="glass-panel rounded-2xl p-12 text-center border border-white/10 my-8">`);
      Bookmark($$renderer2, { class: "w-12 h-12 text-slate-600 mx-auto mb-3" });
      $$renderer2.push(`<!----> <h3 class="text-lg font-bold text-white mb-2">Your watchlist is empty</h3> <p class="text-sm text-slate-400 max-w-sm mx-auto mb-6">Click the bookmark icon on any video card to save it for quick access later.</p> <a href="/library" class="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-500 transition-all shadow-glow">`);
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
