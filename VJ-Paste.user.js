// ==UserScript==
// @name         VJ Paste · 题号速填
// @namespace    local.castle.vjpaste
// @version      1.2.0
// @license      GPL-3.0-only
// @description  点击 VJ 或按 Alt+V，将剪贴板题号转换为 VJudge 标记并插入光标处。
// @match        https://vjudge.net/*
// @match        https://www.vjudge.net/*
// @match        https://vjudge.com/*
// @match        https://www.vjudge.com/*
// @run-at       document-idle
// @noframes
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// ==/UserScript==
// SPDX-License-Identifier: GPL-3.0-only
(() => {
'use strict';
function problems(raw) {
    const s = raw.normalize('NFKC');
    const hits = [];
    const upper = x => x.toUpperCase();
    const cf = (n, a, gym = false) => (gym || n.length >= 6 ? 'Gym-' : 'CodeForces-') + n + upper(a);
    const at = id => 'AtCoder-' + id.toLowerCase().replace(/^(a[brgh]c)(\d{1,3})_?([a-z]\d*)$/, (_,p,n,a) => p + n.padStart(3,'0') + '_' + a);
    function scan(re, fn) {
        for (const m of s.matchAll(re)) {
            const id = fn(...m.slice(1));
            if (id) hits.push({i:m.index, end:m.index+m[0].length, id});
        }
    }
    scan(/\[problem:([a-z0-9一-龥_.+-]+)\]/gi, x=>x);
    scan(/\bvjudge\.(?:net|com)\/problem\/([^\s/?#)\]，。]+)/gi,x=>{
        try { x=decodeURIComponent(x); } catch {return;}
        return /^[a-z0-9一-龥_.+]+-[\w+-]+$/i.test(x) && x;
    });
    scan(/\batcoder\.jp\/(?:contests\/[\w-]+\/)?tasks\/([\w-]+)/gi,at);
    scan(/\b(?:codeforces\.(?:com|ru)|codeforces\.ml)\/(?:(contest|gym)\/|problemset\/problem\/)(\d+)\/(?:problem\/)?([a-z]\d*)\b/gi,(k,n,a)=>cf(n,a,k?.toLowerCase()==='gym'));
    scan(/\b(?:AT_|AtCoder[\s:-]+)?(a[brgh]c\d{1,3}[\s_-]?[a-z]\d*)\b/gi,x=>at(x.replace(/[\s-]/,'_')));
    scan(/\b(?:AT_|AtCoder[\s:-]+)([\w-]+_[\w-]+)\b/gi,at);
    scan(/\b(CF|CodeForces|Gym)[\s:#-]*(\d{1,7})[\s_-]*([a-z]\d*)\b/gi,(k,n,a)=>cf(n,a,upper(k)==='GYM'));
    scan(/\b(\d{3,5})([A-Z]\d?)\b/g,(n,a)=>cf(n,a));
    scan(/(?:洛谷[\s:-]*|\b(?:luogu[\s:-]*)?)(P\d{4,6}|B\d{4}|UVA\d+|SP\d+|U\d+|T\d+)\b/gi,x=>/^uva/i.test(x)?'UVA-'+x.slice(3):'洛谷-'+upper(x));
    scan(/\b(?:luogu\.(?:com\.cn|com|org)\/problem\/)([a-z]\d+)\b/gi,x=>'洛谷-'+upper(x));
    const sites = [
        ['HDU','hdu',/acm\.hdu\.edu\.cn\/showproblem\.php\?pid=(\d+)/gi],
        ['POJ','poj',/poj\.org\/problem\?id=(\d+)/gi],
        ['ZOJ','zoj',/zoj\.pintia\.cn\/problem-sets\/\d+\/problems\/(\d{4})\b/gi],
        ['UVA','uva|uv a',/onlinejudge\.org\/external\/\d+\/(\d+)\.pdf/gi],
        ['CSES','cses',/cses\.fi\/problemset\/task\/(\d+)/gi],
        ['LibreOJ','loj|libreoj',/(?:loj\.ac|libreoj\.org)\/p\/(\d+)/gi],
        ['UOJ','uoj',/uoj\.ac\/problem\/(\d+)/gi],
        ['LightOJ','lightoj',/lightoj\.com\/volume_showproblem\.php\?problem=(\d+)/gi],
        ['HackerRank',null,/hackerrank\.com\/challenges\/([\w-]+)/gi],
        ['SPOJ',null,/spoj\.com\/problems\/(\w+)/gi,upper],
        ['CodeChef',null,/codechef\.com\/(?:[\w-]+\/)?problems\/(\w+)/gi,upper],
        ['Kattis',null,/kattis\.com\/problems\/([\w-]+)/gi],
        ['Aizu','aoj|aizu',/u-aizu\.ac\.jp\/(?:onlinejudge\/description\.jsp\?id=|problems\/)(\w+)/gi],
        ['URAL','ural|timus',/timus\.ru\/problem\.aspx\?(?:\w+=\w+&)*num=(\d+)/gi],
        ['HYSBZ','bzoj|hysbz'],['HUST','hust'],['FZU','fzu'],['NBUT','nbut'],['SGU','sgu'],['SCU','scu'],['HRBUST','hrbust']
    ];
    for (const [oj,alias,url,fmt=x=>x] of sites) {
        if (url) scan(url,x=>oj+'-'+fmt(x));
        if (alias) scan(new RegExp('\\b(?:'+alias+')[\\s:#-]*(\\d{1,9})\\b','gi'),x=>oj+'-'+x);
    }
    scan(/\b(SPOJ|CodeChef|Kattis|HackerRank|Aizu|AOJ)[\s:#-]+([\w-]+)\b/gi,(k,x)=>{
        const oj=upper(k)==='AOJ'?'Aizu':sites.find(([n])=>upper(n)===upper(k))[0];
        return oj+'-'+(['Kattis','HackerRank'].includes(oj)?x:upper(x));
    });
    let end=-1;
    const out=new Set();
    for(const h of hits.sort((a,b)=>a.i-b.i || b.end-a.end)) {
        if(h.i<end) continue;
        end=h.end;
        out.add('[problem:'+h.id+']');
    }
    return [...out];
}
function put(text) {
    let doc = document, el = doc.activeElement;
    while (el) {
        if (el.shadowRoot?.activeElement) el = el.shadowRoot.activeElement;
        else if (el.localName === 'iframe' && el.contentDocument) {
            doc = el.contentDocument;
            el = doc.activeElement;
        } else break;
    }
    if (!el || el.disabled || el.readOnly || el.closest('[inert]')) return false;
    const field = el.localName === 'textarea' || (el.localName === 'input' && ['text','search'].includes(el.type));
    if (!field && !el.isContentEditable) return false;
    if (field && el.maxLength >= 0 && el.value.length + text.length - (el.selectionEnd-el.selectionStart) > el.maxLength) return false;
    if (!field && !el.contains(doc.getSelection()?.anchorNode)) return false;
    el.focus({preventScroll:true});
    const before = field ? el.value : el.textContent;
    let changed = false;
    const seen = () => changed = true;
    doc.addEventListener('input',seen,true);
    try { doc.execCommand('insertText',false,text); }
    catch {}
    finally { doc.removeEventListener('input',seen,true); }
    if (changed || before !== (field ? el.value : el.textContent)) return true;
    if (!field || doc.activeElement !== el || el.value !== before) return false;
    el.setRangeText(text,el.selectionStart,el.selectionEnd,'end');
    el.dispatchEvent(new InputEvent('input',{bubbles:true,composed:true,inputType:'insertText',data:text}));
    return true;
}
const host = document.createElement('div');
host.style.cssText='all:initial;position:fixed;bottom:22px;right:20px;z-index:2147483647';
const root = host.attachShadow({mode:'closed'});
root.innerHTML=`
<style>
*{box-sizing:border-box;font:14px/1.5 system-ui,sans-serif}
button,textarea{display:block;color:#173c48;background:white;border:1px solid #c7dedb;border-radius:9px;padding:8px 11px;text-align:left;width:100%;margin-top:7px;overflow-wrap:anywhere;cursor:pointer}
button:hover{background:#e2f6ef;border-color:#087464}
#vj{width:auto;margin:0 0 0 auto;background:#0e4554;color:white;font-weight:bold;box-shadow:0 3px 14px #00253635;border:none;border-radius:24px;padding:10px 16px}
#vj:hover{background:#077968}
section{width:min(340px,88vw);padding:14px;background:#f4faf9;border:1px solid #c7dedb;box-shadow:0 8px 30px #00253626;color:#153b48;border-radius:14px;margin-bottom:10px;overflow:auto;max-height:65vh}
#close{float:right;width:auto;margin:0 0 4px 8px;padding:0 7px;font-size:17px}
textarea{cursor:text;font-family:monospace}
nav{display:flex;align-items:center;background:#0e4554;border-radius:22px;box-shadow:0 3px 14px #00253635;white-space:nowrap}
nav button{margin:0;width:auto;color:white;background:transparent;border:0;border-radius:22px;padding:10px}
nav button:hover{background:#077968}
#grip{color:#8ce7ce;font-size:19px;padding:0 0 0 12px}
#vj,#grip,#title{touch-action:none;user-select:none;cursor:grab}
#title{display:block;font-weight:bold;min-height:26px}
#vj{box-shadow:none;padding:10px}
#history{padding-right:14px}
section{position:absolute;margin:0}
</style>
<section hidden><button id="close" aria-label="关闭">×</button><span id="title"></span><main></main></section>
<nav><b id="grip" title="拖动调整位置">⠿</b><button id="vj" title="插入 VJudge 题号 · Alt+V">VJ 速填</button><button id="history">历史</button></nav>`;
document.body.append(host);
const panel=root.querySelector('section'), list=root.querySelector('main'), msg=root.querySelector('span');
const bar=root.querySelector('nav');
const clamp=(x,max)=>Math.max(0,Math.min(x,max));
function position(x,y){
    x=clamp(x,innerWidth-bar.offsetWidth);
    y=clamp(y,innerHeight-bar.offsetHeight);
    Object.assign(host.style,{left:x+'px',top:y+'px',right:'auto',bottom:'auto'});
    const below=innerHeight-y-bar.offsetHeight;
    const up=y>=below;
    Object.assign(panel.style,{
        left:(clamp(x+bar.offsetWidth-Math.min(340,innerWidth*.88),innerWidth-Math.min(340,innerWidth*.88))-x)+'px',
        top:up?'auto':'calc(100% + 6px)',bottom:up?'calc(100% + 6px)':'auto',
        maxHeight:Math.max(0,Math.min(innerHeight*.65,Math.max(y,below)-10))+'px'
    });
}
let saved=GM_getValue('position',null);
function restore(){
    position(saved?.x ?? innerWidth-bar.offsetWidth-20,saved?.y ?? innerHeight-bar.offsetHeight-22);
}
restore();
window.addEventListener('resize',restore);
let drag=null, moved=false;
for(const handle of root.querySelectorAll('#vj,#grip,#title')){
    handle.onpointerdown=e=>{
        if(!e.isTrusted || e.button!==0 || !e.isPrimary) return;
        moved=false;
        drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:host.offsetLeft,top:host.offsetTop};
        handle.setPointerCapture(e.pointerId);
    };
    handle.onpointermove=e=>{
        if(!drag || drag.id!==e.pointerId) return;
        const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
        if(!moved && Math.hypot(dx,dy)<5) return;
        moved=true;
        position(drag.left+dx,drag.top+dy);
    };
    handle.onlostpointercapture=e=>{
        if(!drag || drag.id!==e.pointerId) return;
        drag=null;
        if(moved){
            saved={x:host.offsetLeft,y:host.offsetTop};
            GM_setValue('position',saved);
        }
    };
}
function remember(value){
    const ids=value.split(' ');
    const data=[...new Set([...ids,...GM_getValue('history',[])])].slice(0,50);
    GM_setValue('history',data);
}
function historyView(){
    const data=GM_getValue('history',[]);
    show(data.length?'最近使用 · '+data.length+' / 50':'暂无历史记录');
    if(!data.length) return;
    button('清空历史',()=>{
        if(window.confirm('清空所有 VJ 题号记录？')){
            GM_setValue('history',[]);
            historyView();
        }
    });
    for(const id of data) button(id,()=>insert(id));
}
root.querySelector('#history').onclick=e=>{
    if(!e.isTrusted) return;
    if(document.activeElement!==host) capture();
    closePanel();
    historyView();
};
GM_registerMenuCommand('重置浮窗位置',()=>{
    saved=null;
    GM_setValue('position',null);
    restore();
});
let target, selection, serial=0;
function closePanel(){ serial++; panel.hidden=true; list.replaceChildren(); }
function show(t){ panel.hidden=false; panel.scrollTop=0; msg.textContent=t; list.replaceChildren(); }
function button(label,fn){
    const b=document.createElement('button');
    b.textContent=label;
    b.onclick=e=>{if(e.isTrusted) fn();};
    list.append(b);
}
function capture(){
    target=document.activeElement;
    selection=null;
    const sel=window.getSelection();
    if(target?.isContentEditable && sel?.rangeCount && target.contains(sel.anchorNode)){
        selection=sel.getRangeAt(0).cloneRange();
    }
}
function insert(value){
    try {
        if(target?.isConnected && target!==host && target!==document.body && target!==document.documentElement){
            target.focus({preventScroll:true});
            if(selection && target.contains(selection.commonAncestorContainer)){
                const s=window.getSelection();
                s.removeAllRanges(); s.addRange(selection);
            }
            if(document.activeElement===target && put(value)){ remember(value); closePanel(); return; }
        }
    } catch {}
    show('请复制结果，粘贴到目标编辑框。');
    const box=document.createElement('textarea');
    box.value=value; box.readOnly=true; list.append(box); box.select();
    button('复制结果',async()=>{
        box.select();
        try { await navigator.clipboard.writeText(value); remember(value); msg.textContent='已复制。'; }
        catch { msg.textContent='请按 ⌘C 或 Ctrl+C 复制。'; }
    });
}
function convert(text){
    const ids=text.length<=500000 ? problems(text) : [];
    if(ids.length===1) return insert(ids[0]);
    if(!ids.length) return manual(text.length>500000?'内容太长，请只粘贴题号附近的文字。':'未识别题号，请粘贴题号或链接。');
    show('选择要插入的题号（共 '+ids.length+' 道，最多显示 100 道）');
    if(ids.length<=100) button('全部插入 · 空格分隔',()=>insert(ids.join(' ')));
    for(const id of ids.slice(0,100)) button(id,()=>insert(id));
}
function manual(t){
    show(t);
    const box=document.createElement('textarea');
    box.placeholder='例如 arc074a、CF1344D、P1001';
    list.append(box);
    box.addEventListener('paste',e=>{
        if(!e.isTrusted || !e.clipboardData) return;
        e.preventDefault();
        convert(e.clipboardData.getData('text/plain'));
    });
    button('识别并插入',()=>convert(box.value));
    box.focus();
}
async function start(){
    if(document.activeElement!==host) capture();
    closePanel();
    const id=serial;
    let text;
    try { text=await navigator.clipboard.readText(); }
    catch {
        if(id===serial) manual('浏览器未允许读取，请在这里按 ⌘V 或 Ctrl+V。');
        return;
    }
    if(id===serial) convert(text);
}
root.addEventListener('mousedown',e=>{if(e.target.closest('button,#grip,#title')) e.preventDefault();});
root.querySelector('#vj').onclick=e=>{if(e.isTrusted && (!moved || !e.detail)) start();};
root.querySelector('#close').onclick=closePanel;
document.addEventListener('keydown',e=>{
    if(!e.isTrusted || e.repeat || e.isComposing) return;
    if(e.key==='Escape' && !panel.hidden) closePanel();
    if(e.code==='KeyV' && e.altKey && !e.shiftKey && !e.ctrlKey && !e.metaKey){
        e.preventDefault(); start();
    }
},true);
document.addEventListener('pointerdown',e=>{if(e.target!==host) closePanel();},true);
if(typeof GM_registerMenuCommand==='function') GM_registerMenuCommand('插入 VJudge 题号',start);
})();
