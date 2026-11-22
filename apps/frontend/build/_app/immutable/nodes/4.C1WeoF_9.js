import{c as H,a as n,d as N,f as m,b as j}from"../chunks/DZZI9N_g.js";import{I as F,s as I,i as T,e as W}from"../chunks/BDFbDN11.js";import{m as z,p as A,o as L,f as P,g as o,n as p,i as s,j as f,l as q}from"../chunks/BVJywMbG.js";import{i as _}from"../chunks/DRs6yX1V.js";import{l as B,b as D,s as E,a as G}from"../chunks/D0AUhkvf.js";import{h as y,V as J}from"../chunks/BehALoiS.js";import{T as K}from"../chunks/DOmktz8j.js";import{C as O}from"../chunks/DiHdRAB5.js";import{F as Q}from"../chunks/CxhjPl8U.js";function R(v,d){const i=B(d,["children","$$slots","$$events","$$legacy"]);/**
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
 */const h=[["path",{d:"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"}],["path",{d:"M3 3v5h5"}],["path",{d:"M12 7v5l4 2"}]];F(v,D({name:"history"},()=>i,{get iconNode(){return h},children:(x,u)=>{var r=H(),l=z(r);I(l,d,"default",{}),n(x,r)},$$slots:{default:!0}}))}var U=m('<button class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 border border-rose-500/20 transition-all"><!> <span>Clear History</span></button>'),X=m('<div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-4"></div>'),Y=m('<div class="glass-panel rounded-2xl p-12 text-center border border-white/10 my-8"><!> <h3 class="text-lg font-bold text-white mb-2">No watch history yet</h3> <p class="text-sm text-slate-400 max-w-sm mx-auto mb-6">Videos you open and play will automatically appear here so you can easily resume watching.</p> <a href="/library" class="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-nexify-teal text-[#091118] text-sm font-bold hover:bg-nexify-hover transition-all shadow-teal-glow"><!> <span>Start Watching</span></a></div>'),Z=m('<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6"><div class="flex items-center justify-between mb-8"><div><h1 class="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2"><!> <span>Watch History</span></h1> <p class="text-xs sm:text-sm text-slate-400 mt-1">Videos you have watched or previewed recently in portrait poster gallery.</p></div> <!></div> <!></div>');function dt(v,d){A(d,!1);const i=()=>G(y,"$historyStore",h),[h,x]=E();L(()=>{y.init()});function u(){confirm("Clear all playback history?")&&y.clear()}T();var r=Z(),l=o(r),g=o(l),b=o(g),w=o(b);R(w,{class:"w-6 h-6 text-nexify-teal"}),p(2),s(b),p(2),s(g);var $=f(g,2);{var k=e=>{var t=U(),a=o(t);K(a,{class:"w-3.5 h-3.5"}),p(2),s(t),j("click",t,u),n(e,t)};_($,e=>{i().length>0&&e(k)})}s(l);var C=f(l,2);{var M=e=>{var t=X();W(t,5,i,a=>a.id,(a,c)=>{J(a,{get video(){return q(c)},layout:"portrait"})}),s(t),n(e,t)},S=e=>{var t=Y(),a=o(t);O(a,{class:"w-12 h-12 text-slate-600 mx-auto mb-3"});var c=f(a,6),V=o(c);Q(V,{class:"w-4 h-4"}),p(2),s(c),s(t),n(e,t)};_(C,e=>{i().length>0?e(M):e(S,-1)})}s(r),n(v,r),P(),x()}N(["click"]);export{dt as component};
