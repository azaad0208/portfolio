/* "AI Summarize" beside "Summarize". The AI reads work/fitos-text.html (built by docs/tools/make-fitos-text.py). */
(()=>{
const PAGE='https://abhishekbhowmick.netlify.app/work/fitos-text.html';
const ASK=`Read this case study: ${PAGE}\nSummarize it, then answer my questions using this page. If something is not on the page, say so.`;
const AI=[['ChatGPT','https://chatgpt.com/?q='],['Claude','https://claude.ai/new?q='],['Perplexity','https://www.perplexity.ai/search?q='],['Google AI','https://www.google.com/search?udm=50&q=']];
const box=document.createElement('div');box.className='ai-sum';
box.innerHTML=`<button type="button" class="sum-open-btn" aria-expanded="false" aria-controls="ai-sum-list">AI Summarize<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>
<ul id="ai-sum-list" hidden>${AI.map(a=>`<li><a href="${a[1]+encodeURIComponent(ASK)}" target="_blank" rel="noopener nofollow">${a[0]}</a></li>`).join('')}</ul>`;
const btn=box.querySelector('button'),list=box.querySelector('ul');
const set=on=>{list.hidden=!on;btn.setAttribute('aria-expanded',on)};
btn.onclick=()=>set(list.hidden);
list.onclick=()=>set(false);
document.addEventListener('click',e=>{if(!box.contains(e.target))set(false)});
box.addEventListener('keydown',e=>{if(e.key=='Escape'){set(false);btn.focus()}});
const place=()=>{const s=document.querySelector('.words>.sum-open-btn');if(!s)return false;s.after(box);return true};
if(!place()){const w=new MutationObserver(()=>{if(place())w.disconnect()});w.observe(document.body,{childList:true,subtree:true})}
})();
