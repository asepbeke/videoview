import{c as u,a as p}from"./C0NzqNdC.js";import{I as m,s as w}from"./C4dHswj1.js";import{f as S,w as l}from"./Dz1QIGaI.js";import{l as g,b as y}from"./HGedp7vr.js";function O(a,t){const i=g(t,["children","$$slots","$$events","$$legacy"]);/**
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
 */const e=[["path",{d:"m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"}]];m(a,y({name:"bookmark"},()=>i,{get iconNode(){return e},children:(n,r)=>{var o=u(),s=S(o);w(s,t,"default",{}),p(n,o)},$$slots:{default:!0}}))}const f="cinelib_s5_favorites",c="cinelib_s5_history";function I(){const{subscribe:a,set:t,update:i}=l([]);return{subscribe:a,init:()=>{if(!(typeof window>"u"))try{const e=localStorage.getItem(f);t(e?JSON.parse(e):[])}catch{t([])}},toggle:e=>{let n=!1;return i(r=>{const o=r.some(d=>d.id===e.id);n=!o;const s=o?r.filter(d=>d.id!==e.id):[e,...r];return typeof window<"u"&&localStorage.setItem(f,JSON.stringify(s)),s}),n},clear:()=>{typeof window<"u"&&localStorage.removeItem(f),t([])}}}function _(){const{subscribe:a,set:t,update:i}=l([]);return{subscribe:a,init:()=>{if(!(typeof window>"u"))try{const e=localStorage.getItem(c);t(e?JSON.parse(e):[])}catch{t([])}},add:e=>{i(n=>{const r=n.filter(s=>s.id!==e.id),o=[{...e,watchedAt:new Date().toISOString()},...r].slice(0,50);return typeof window<"u"&&localStorage.setItem(c,JSON.stringify(o)),o})},remove:e=>{i(n=>{const r=n.filter(o=>o.id!==e);return typeof window<"u"&&localStorage.setItem(c,JSON.stringify(r)),r})},clear:()=>{typeof window<"u"&&localStorage.removeItem(c),t([])}}}const N=I(),J=_();export{O as B,N as f,J as h};
