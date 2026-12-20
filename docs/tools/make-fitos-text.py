# Builds work/fitos-text.html (words only, for AI tools) from the FitOS case study.
# Run after any change to case-source/fitos*.html:  python docs/tools/make-fitos-text.py
from playwright.sync_api import sync_playwright
read=lambda f:open(f,encoding='utf-8').read()
JS=r'''([full,draft])=>{
const P=s=>new DOMParser().parseFromString(s,'text/html'),doc=P(full),d=P(draft);
doc.querySelectorAll('.work-panel').forEach(s=>{if(s.id!='tldr'&&s.id!='references')s.remove()});
let at=doc.querySelector('#tldr');d.querySelectorAll('.work-panel').forEach(s=>{at.after(s);at=s});
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;'),clean=s=>s.replace(/\s+/g,' ').trim(),out=[];
/* role tabs: say which role each pane belongs to */
doc.querySelectorAll('.sb').forEach(sb=>{const l=[...sb.querySelectorAll('label')];sb.querySelectorAll('.sb-pane').forEach((p,i)=>{if(l[i]){const h=doc.createElement('h3');h.textContent=clean(l[i].textContent);p.prepend(h)}});l.forEach(x=>x.remove())});
const BLOCK='div,section,article,aside,header,footer,p,ul,ol,li,h1,h2,h3,h4,h5,h6,table,thead,tbody,tr,figure,figcaption,blockquote,cite,dl,dt,dd,img,video,svg';
const text=n=>{if(n.nodeType==3)return n.textContent;if(n.nodeType!=1||n.matches('script,style,input,button'))return '';
 if(n.matches('br'))return ' ';
 if(n.matches('a[href^="http"]'))return clean(n.textContent)+' ('+n.href+')';
 const kids=[...n.children],bare=![...n.childNodes].some(c=>c.nodeType==3&&c.textContent.trim());
 if(bare&&kids.length>1)return kids.map(c=>clean(text(c))).filter(Boolean).join(n.matches('.v-chain')?' → ':' — ');
 return [...n.childNodes].map(text).join('')};
const put=(tag,s)=>{s=clean(s);if(s)out.push(`<${tag}>${esc(s)}</${tag}>`)};
const walk=n=>{
 if(n.matches('script,style,input,button,nav,.au-two'))return;
 if(n.matches('img')){if(n.alt)put('p','[Picture: '+n.alt+']');return}
 if(n.matches('video')){const a=n.getAttribute('aria-label');if(a)put('p','[Video: '+a+']');return}
 if(n.matches('svg')){const t=[...n.querySelectorAll('text')].map(x=>clean(x.textContent)).filter(Boolean),a=n.getAttribute('aria-label');if(a||t.length)put('p','[Diagram: '+[a,t.join(', ')].filter(Boolean).join('. ')+']');return}
 if(n.matches('tr')){put('p',[...n.children].map(c=>clean(text(c))).join(' | '));return}
 const h=/^H[1-6]$/.test(n.tagName);
 if(h){put(n.tagName.toLowerCase(),text(n));return}
 if(!n.querySelector(BLOCK)){put(n.matches('li')?'li':'p',text(n));return}
 let run='';const flush=()=>{put(n.matches('li')?'li':'p',run);run=''};
 n.childNodes.forEach(c=>{if(c.nodeType==1&&(c.matches(BLOCK)||c.querySelector(BLOCK))){flush();walk(c)}else run+=' '+text(c)+' '});flush()};
const hero=doc.querySelector('.work-hero-copy');
const chips=hero.querySelector('.ai-work-chips');if(chips){const x=doc.createElement('p');x.textContent='AI tools used: '+[...new Set([...chips.children].map(c=>clean(c.textContent)).concat('Perplexity','Claude'))].join(', ');chips.replaceWith(x)}
doc.querySelectorAll('.sb-xlink').forEach(n=>n.remove());
doc.querySelectorAll('h3>b:first-child').forEach(n=>n.remove());
doc.querySelectorAll('.work-pill').forEach(n=>{const t=clean(n.textContent).replace(/:$/,''),p=n.parentElement,lead=[...p.childNodes].find(c=>c.textContent.trim())===n;
 if(!p.matches('li,h2,h3,h4,.au-shot'))return;const only=[...p.childNodes].every(c=>c.nodeType==1||!c.textContent.trim());
 n.textContent=only&&p.children.length>1?t:(lead?t+': ':' ('+t+')')});
doc.querySelectorAll('.v-solve>.v-head').forEach(n=>n.remove());
doc.querySelectorAll('.v-solve>li').forEach(li=>{const [a,b,c]=li.children;const x=doc.createElement('p');const h=a.querySelector('strong'),d=a.querySelector('span');x.textContent='Problem: '+(h&&d?clean(h.textContent)+'. '+clean(d.textContent):clean(a.textContent)).replace(/\.$/,'')+'. Consequence: '+clean(b.textContent)+'. FitOS solves it with: '+clean(c.textContent)+'.';li.replaceWith(x)});
doc.querySelectorAll('.au-card,.v-tasks>li').forEach(li=>{const d=doc.createElement('div'),t=li.querySelector(':scope>strong');if(t){const h=doc.createElement('h3');h.textContent=t.textContent;t.replaceWith(h)}const k=li.querySelector(':scope>.au-tag');if(k){const x=doc.createElement('p');x.textContent='Type: '+k.textContent;k.replaceWith(x)}d.append(...li.childNodes);li.replaceWith(d)});
doc.querySelectorAll('.v-jobs blockquote').forEach(q=>{const c=q.querySelector('cite');if(c){const h=doc.createElement('h3');h.textContent=c.textContent;c.remove();q.prepend(h)}});
walk(hero);doc.querySelectorAll('.work-panel').forEach(walk);
return out.join('\n').replace(/(?:<li>[^\n]*<\/li>\n?)+/g,m=>'<ul>\n'+m.trim()+'\n</ul>\n')}'''
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome');g=b.new_page()
    g.route('**/*',lambda r:r.abort())
    body=g.evaluate(JS,[read('case-source/fitos.html'),read('case-source/fitos-short.html')])
    b.close()
URL='https://abhishekbhowmick.netlify.app/work/fitos.html'
page=f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>FitOS case study, text version | Abhishek Bhowmick</title>
<meta name="description" content="Words-only version of the FitOS case study by Abhishek Bhowmick.">
<style>body{{max-width:720px;margin:0 auto;padding:24px 18px 60px;font:17px/1.6 system-ui,sans-serif;color:#14185a;background:#fbfbf7}}h1,h2,h3,h4{{line-height:1.25}}h2{{margin-top:36px}}a{{color:#2b3bd6;overflow-wrap:anywhere}}</style>
</head>
<body>
<p>This is the words-only version of the FitOS case study by Abhishek Bhowmick, made so that it can be read easily, including by AI tools. Pictures, videos and diagrams are described in square brackets. Full case study with visuals: <a href="{URL}">{URL}</a></p>
<main>
{body}
</main>
</body>
</html>
'''
open('work/fitos-text.html','w',encoding='utf-8',newline='\n').write(page)
# the same words inside the case study page's own file, for tools that do not run scripts.
# The script right after removes them at once, so visitors only ever see the designed page.
import sys,re
def inside(target):
    t=open(target,encoding='utf-8',newline='').read()
    nl='\r\n' if '\r\n' in t else '\n'
    block=('<!--words:start (built by docs/tools/make-fitos-text.py, do not edit)-->\n<script>document.documentElement.classList.add("js")</script><style>.js #case-words{display:none}</style>\n'
      '<article id="case-words">\n'+body+'\n</article>\n<script>document.getElementById("case-words").remove()</script>\n<!--words:end-->').replace('\n',nl)
    if '<!--words:start' in t: t=re.sub(r'<!--words:start[\s\S]*?<!--words:end-->',lambda m:block,t)
    else:
        a='<a class="home-top"'; assert a in t; t=t.replace(a,block+nl+a,1)
    open(target,'w',encoding='utf-8',newline='').write(t)
for target in sys.argv[1:]: inside(target)
import re
print(len(re.sub(r'<[^>]+>',' ',body).split()),'words')
