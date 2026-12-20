/* "AI Summarize" beside "Summarize". The AI reads the words inside work/fitos.html (put there by docs/tools/make-fitos-text.py). */
(()=>{
const PAGE='https://abhishekbhowmick.netlify.app/work/fitos.html';
const ASK=`Read this case study: ${PAGE}\nSummarize it, then answer my questions using this page. If something is not on the page, say so.`;
/* name, address, logo (the same files the tool chips on the page use) */
const AI=[['ChatGPT','https://chatgpt.com/?q=','../img/icons/chatgpt-logo.webp'],['Claude','https://claude.ai/new?q=','../case/assets/ai/claude.svg'],['Perplexity','https://www.perplexity.ai/search?q=','../case/assets/ai/perplexity.svg'],['Google AI','https://www.google.com/search?udm=50&q=','../img/icons/gemini.webp']];
const box=document.createElement('div');box.className='ai-sum';
box.innerHTML=`<button type="button" class="sum-open-btn" aria-expanded="false" aria-controls="ai-sum-list"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 4l1.8 5.2L17 11l-5.2 1.8L10 18l-1.8-5.2L3 11l5.2-1.8zM18 3v4M16 5h4M18.5 16v4M16.5 18h4"/></svg>AI Summarize<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>
<ul id="ai-sum-list" hidden>${AI.map(a=>`<li><a href="${a[1]+encodeURIComponent(ASK)}" target="_blank" rel="noopener nofollow"><img src="${a[2]}" alt="" width="22" height="22">${a[0]}</a></li>`).join('')}</ul>`;
const btn=box.querySelector('button'),list=box.querySelector('ul');
const set=on=>{list.hidden=!on;btn.setAttribute('aria-expanded',on)};
btn.onclick=()=>set(list.hidden);
list.onclick=()=>set(false);
document.addEventListener('click',e=>{if(!box.contains(e.target))set(false)});
box.addEventListener('keydown',e=>{if(e.key=='Escape'){set(false);btn.focus()}});
const place=()=>{const s=document.querySelector('.words>.sum-open-btn');if(!s)return false;s.after(box);return true};
if(!place()){const w=new MutationObserver(()=>{if(place())w.disconnect()});w.observe(document.body,{childList:true,subtree:true})}
})();
