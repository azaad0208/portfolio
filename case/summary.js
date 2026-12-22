/* "Summarize" on each case study: a short version in a pop-up. Every fact here is taken from the full page; keep the two in step. */
(()=>{
const DATA={
 hive:{title:'Hive in one minute',
  photo:['../img/projects/ai/hive.webp','Hive, the AI design system engineer'],
  facts:[['6','tools in one panel'],['10','AI providers, your own key'],['Free','open source, MIT licence']],
  learned:['Big AI requests drift, so Hive works in small batches and checks the result.','AI should be honest about cost, so every result shows requests, tokens and price.'],
  lead:'A free, open-source Figma plugin that builds, documents and audits design systems with AI, tied to the real variables in your file.',
  blocks:[
   ['The problem','Building a design system by hand is slow and repetitive. Generic AI makes layers that look right but connect to nothing.'],
   ['My role','Designer, developer, builder and first-time user.'],
   ['How it works',['Reads your tokens, text styles and components first','Builds from what already exists','Checks the result and helps fix what drifted'],'two'],
   ['Six tools',['Tokens: a token system from one brief','Components: real Figma component sets','Table Builder: tables on the same tokens','Docs: style guide and spec sheets','Audit: scores a screen and suggests fixes','Publisher: exports tokens for code'],'two']],
  status:[['Live','Open source on GitHub, under the MIT licence']],
  note:'Built and tested in real Figma files. You use your own AI key; there is no server in the middle.',
  link:['View on GitHub','https://github.com/abcreativeux-a11y/Hive-Figma-Plugin']},
 fitos:{title:'FitOS in one minute',
  photo:['../img/projects/ai/Fitos-gym_ecosystem.webp?v=chalk4','FitOS, one gym ecosystem'],
  facts:[['4','kinds of user, one system'],['3','gyms: where it started'],['5','fitness platforms studied']],
  learned:['Useful does not automatically mean adopted. Trainers and members need time and onboarding.','The strongest outcome is not the number of features. It is how they work together.'],
  lead:'One real-time operating system for multi-branch gyms, connecting owners, branches, trainers and members.',
  blocks:[
   ['The problem','A client with three gyms could not be at all of them. Work ran on WhatsApp, calls, paper registers and manual coordination.'],
   ['My role','Research, design and development, with AI tools and agents.'],
   ['Who it serves',['Global Owner: sees every branch','Branch Co-Owner: runs one branch','Trainer: shifts, clients and workouts','Trainee: entry, workouts and renewal'],'two'],
   ['The idea','Enter once, use everywhere. A member checks in once, and the trainer, branch and owner each see what matters to them.','two'],
   ['From research to screens',['Owner cannot be at every branch: one network command center','Membership checks slow the desk: the plan is checked at check-in','Trainer presence was unclear: clock-in and clock-out','Client details were scattered: one view for each client'],'two']],
  status:[['Live','Owner and Co-Owner operations, trainer clock-in/out'],['In adoption','Trainer workflows'],['Designed, not live','Trainee experience']],
  note:'Early reports show much less operational effort and reporting time. No exact figure is claimed yet; it is still being measured.'}
};
const which=document.body.dataset.p=='fitos'?'fitos':'hive',d=DATA[which];
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
const body=v=>typeof v=='string'?`<p>${esc(v)}</p>`:`<ul>${v.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`;

const box=document.createElement('dialog');
box.className='sum';box.setAttribute('aria-labelledby','sum-title');
box.innerHTML=`<div class="sum-sheet"><div class="sum-head"><h2 id="sum-title">${d.title}</h2><button type="button" class="sum-x" aria-label="Close summary"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg><span>Close</span></button></div>
<div class="sum-body"><div class="sum-top"><p class="sum-lead">${esc(d.lead)}</p><figure class="sum-photo"><img src="${d.photo[0]}" alt="${d.photo[1]}"></figure></div>
<ul class="sum-facts">${d.facts.map(f=>`<li><b>${f[0]}</b><span>${f[1]}</span></li>`).join('')}</ul>
<div class="sum-grid">${d.blocks.map(b=>`<section class="${b[2]?'wide':''}"><h3>${b[0]}</h3>${body(b[1])}</section>`).join('')}</div>
<section class="sum-learned"><h3>What I learned</h3>${body(d.learned)}</section>
<section class="sum-now"><h3>Where it is now</h3><dl>${d.status.map(s=>`<div><dt data-s="${s[0][0]}">${s[0]}</dt><dd>${esc(s[1])}</dd></div>`).join('')}</dl><p>${esc(d.note)}</p></section>
<div class="sum-foot"><button type="button" class="sum-go">Read the full case study</button>${d.link?`<a href="${d.link[1]}" target="_blank" rel="noopener">${d.link[0]}</a>`:''}</div></div></div>`;

const open=()=>{box.classList.remove('closing');document.documentElement.classList.add('sum-open');box.showModal();box.scrollTop=box.querySelector('.sum-body').scrollTop=0};
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const close=()=>{if(!box.open||box.classList.contains('closing'))return;box.classList.add('closing');
 setTimeout(()=>{box.close();box.classList.remove('closing');document.documentElement.classList.remove('sum-open')},still?0:matchMedia('(max-width:640px)').matches?420:220)};
box.querySelector('.sum-x').onclick=box.querySelector('.sum-go').onclick=close;
box.addEventListener('cancel',e=>{e.preventDefault();close()});
box.addEventListener('click',e=>{if(e.target===box)close()});

const btn=document.createElement('button');
btn.type='button';btn.className='sum-open-btn';btn.setAttribute('aria-haspopup','dialog');
btn.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M5 12h14M5 17h8"/></svg>Summarize';
btn.onclick=open;

/* the introduction is built by case.js, so wait for it */
const place=()=>{const words=document.querySelector('.words');if(!words)return false;words.append(btn);document.body.append(box);return true};
if(!place()){const watch=new MutationObserver(()=>{if(place())watch.disconnect()});watch.observe(document.body,{childList:true,subtree:true})}
})();
