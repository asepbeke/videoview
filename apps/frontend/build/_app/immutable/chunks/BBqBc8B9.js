import{z as m,A as c,B as u,w as _,v as h,h as $,m as b}from"./BwqUdBQa.js";import{c as y,a as S}from"./BZ1LlmcJ.js";import{I as k,s as E}from"./Dof4IUZH.js";import{l as x,b as z}from"./8-iH52u4.js";function A(e,a,v=a){var o=new WeakSet;m(e,"input",async l=>{var r=l?e.defaultValue:e.value;if(r=f(e)?d(r):r,v(r),c!==null&&o.add(c),await u(),r!==(r=a())){var t=e.selectionStart,s=e.selectionEnd,i=e.value.length;if(e.value=r??"",s!==null){var n=e.value.length;t===s&&s===i&&n>i?(e.selectionStart=n,e.selectionEnd=n):(e.selectionStart=t,e.selectionEnd=Math.min(s,n))}}}),($&&e.defaultValue!==e.value||_(a)==null&&e.value)&&(v(f(e)?d(e.value):e.value),c!==null&&o.add(c)),h(()=>{var l=a();if(e===document.activeElement){var r=c;if(o.has(r))return}f(e)&&l===d(e.value)||e.type==="date"&&!l&&!e.value||l!==e.value&&(e.value=l??"")})}function f(e){var a=e.type;return a==="number"||a==="range"}function d(e){return e===""?null:+e}function B(e,a){const v=x(a,["children","$$slots","$$events","$$legacy"]);/**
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
 */const o=[["circle",{cx:"11",cy:"11",r:"8"}],["path",{d:"m21 21-4.3-4.3"}]];k(e,z({name:"search"},()=>v,{get iconNode(){return o},children:(l,r)=>{var t=y(),s=b(t);E(s,a,"default",{}),S(l,t)},$$slots:{default:!0}}))}export{B as S,A as b};
