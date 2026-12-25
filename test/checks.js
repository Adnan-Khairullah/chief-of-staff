// Runs in the page and leaves its results in #results for run.mjs.
{
const S=i=>document.getElementById(i),w=(ms=60)=>new Promise(r=>setTimeout(r,ms)),out=[];
const ok=(name,pass)=>out.push((pass?'PASS ':'FAIL ')+name),T=window.__t;
const has=(c,f)=>[...T.store].some(([k,v])=>k.startsWith(c+'/')&&f(v));
const btn=(root,t)=>[...S(root).querySelectorAll('button')].find(b=>b.textContent.startsWith(t));
const run=async()=>{
  await w(150);
  ok('old items load, grouped by urgency',[...S('task').querySelectorAll('h3')].map(h=>h.textContent).join()==='Overdue,Today,Next 7 days,Later,No date');
  ok('header counts what is due',S('summary').textContent==='1 overdue, 1 due today, 1 due soon');
  ok('old completed task counts this week',S('brief').textContent.includes('last 7 days\n- Return library books'));

  S('newText').value='Build <i>API</i>';S('newProject').value='Capstone';S('addForm').requestSubmit();await w();
  ok('add task with project',has('items',i=>i.text==='Build <i>API</i>'&&i.project==='Capstone')&&S('newText').value==='');
  ok('saved text is never markup',!S('task').querySelector('i'));
  S('filter').value='Capstone';S('filter').onchange();
  ok('project filter shows only that project',S('task').querySelectorAll('li').length===1);
  ok('brief ignores the filter',S('brief').textContent.includes('Update resume')&&S('brief').textContent.includes('project: Capstone'));
  S('filter').value='';S('filter').onchange();
  S('search').value='python';S('search').oninput();ok('search',S('decision').querySelectorAll('li').length===1&&!S('task').querySelector('li'));S('search').value='';S('search').oninput();

  S('task').querySelector('li button').click();S('edText').value='Lab report v2';S('edForm').requestSubmit();await w();
  ok('edit',has('items',i=>i.text==='Lab report v2')&&!S('editor').open);
  S('note').querySelector('button').click();S('edDelete').click();await w();const gone=!has('items',i=>i.kind==='note');S('undo').click();await w();
  ok('delete and undo',gone&&has('items',i=>i.kind==='note'));
  S('task').querySelector('input').click();await w();ok('complete a task',has('items',i=>i.text==='Lab report v2'&&i.done&&i.doneAt>0));

  S('question').value='What first?';S('askForm').requestSubmit();await w(100);
  ok('chief answer is saved',has('answers',a=>a.q==='What first?'&&a.who==='chief'));
  ok('answer text is never markup',!S('out').querySelector('b'));
  btn('out','Add task').click();await w();
  ok('step becomes a task with its date',has('items',i=>i.text==='Draft the outline'&&i.due==='2027-01-05')&&!!btn('out','Added'));

  S('editAdvisers').click();S('advName0').value='Professor';S('advFocus0').value='marks and viva';S('advName1').value='Professor';S('advForm').requestSubmit();await w();
  ok('duplicate adviser names are refused',S('advisers').open&&!T.store.has('settings/advisers'));
  S('advName1').value='Recruiter';S('advForm').requestSubmit();await w();
  ok('advisers save',!S('advisers').open&&T.store.get('settings/advisers').list[0].name==='Professor'&&S('instructions').textContent.includes('Professor: marks and viva'));
  S('whoBoard').checked=true;S('question').value='Which project?';S('askForm').requestSubmit();await w(100);
  ok('board uses custom advisers',S('out').textContent.includes('A short view from Professor'));
  ok('follow-up keeps the conversation',T.prompts[1].length===3);
  S('review').click();await w(100);
  ok('weekly review',S('out').textContent.includes('Drop or postpone')&&has('answers',a=>a.who==='review')&&T.prompts[2][0].content.includes('Lab report v2'));

  S('clearChat').click();const n=S('pastList').querySelectorAll('li').length;S('pastList').querySelectorAll('.open')[2].click();
  ok('past answer reopens',n===3&&S('out').textContent.includes('What first?'));
  btn('pastList','Delete').click();await w();const two=S('pastList').querySelectorAll('li').length;S('undo').click();await w();
  ok('past answer deletes with undo',two===2&&S('pastList').querySelectorAll('li').length===3);

  T.answer='Start now.\n### **Next Steps:**\n1. **Book the lab** (due 2027-01-08).\n* Call the guide';S('question').value='Loose format?';S('askForm').requestSubmit();await w(100);
  const loose=[...S('out').lastChild.querySelectorAll('button')].find(b=>b.textContent==='Add task');if(loose)loose.click();await w();
  ok('steps are found when Claude formats them differently',has('items',i=>i.text==='Book the lab'&&i.due==='2027-01-08'));T.answer=null;

  S('search').value='python';S('search').oninput();S('newText').value='Visible after adding';S('newProject').value='';S('addForm').requestSubmit();await w();
  ok('a new item shows even during a search',S('task').textContent.includes('Visible after adding'));S('search').value='';S('search').oninput();

  T.failWrites=true;S('task').querySelector('li button').click();S('edForm').requestSubmit();await w();
  ok('error shows inside an open dialog',S('editor').open&&S('editor').contains(S('toast'))&&!S('toast').hidden);S('edCancel').click();
  S('question').value='Unsaved?';S('askForm').requestSubmit();await w(100);
  ok('unsaved answer says how to keep it',S('toastText').textContent.includes('Copy it'));T.failWrites=false;

  T.failWrites=true;S('newText').value='Keep me';S('addForm').requestSubmit();await w();
  ok('failed save keeps the text and says so',S('newText').value==='Keep me'&&S('toastText').textContent.includes('didn’t save'));
  const box=S('task').querySelector('input');box.click();await w();ok('failed tick is reversed',!box.checked);T.failWrites=false;S('newText').value='';
  T.failAsk={code:'rate_limited'};S('question').value='Again?';S('askForm').requestSubmit();await w(100);
  ok('failed question is kept and explained',S('question').value==='Again?'&&S('status').textContent.includes('usage limit')&&!has('answers',a=>a.q==='Again?'));T.failAsk=null;S('question').value='';
  ok('no sideways scroll at '+innerWidth+'px',document.documentElement.scrollWidth<=innerWidth);
};
run().catch(e=>out.push('FAIL crashed: '+(e.stack||e.message||JSON.stringify(e)))).then(()=>{const p=document.createElement('pre');p.id='results';p.hidden=true;p.textContent=out.join('\n');document.body.append(p)});
}
