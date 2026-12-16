(() => {
  'use strict';
  const LEADS_KEY = 'citeanvil_demo_leads_v1';
  const TICKETS_KEY = 'citeanvil_demo_support_tickets_v1';
  const read = (key) => { try { const value = JSON.parse(localStorage.getItem(key) || '[]'); return Array.isArray(value) ? value : []; } catch { return []; } };
  const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; } };
  const escapeText = (value) => String(value ?? '');

  /* Demo 01: Lead qualification and follow-up queue */
  const leadForm = document.getElementById('lead-form');
  const leadBody = document.getElementById('lead-table-body');
  const leadStatus = document.getElementById('lead-status');
  const renderLeads = () => {
    if (!leadBody) return;
    const leads = read(LEADS_KEY);
    const qualified = leads.filter(x => x.priority === 'Priority').length;
    const followups = leads.filter(x => x.status !== 'Contacted').length;
    document.getElementById('lead-total').textContent = leads.length;
    document.getElementById('lead-qualified').textContent = qualified;
    document.getElementById('lead-followups').textContent = followups;
    leadBody.replaceChildren();
    if (!leads.length) {
      const tr=document.createElement('tr'), td=document.createElement('td'); td.colSpan=3; td.className='empty-state'; td.textContent='No sample leads yet. Add one using the form.'; tr.append(td); leadBody.append(tr); return;
    }
    leads.slice().reverse().forEach(lead => {
      const tr=document.createElement('tr');
      const who=document.createElement('td'); const strong=document.createElement('strong'); strong.textContent=lead.name; const small=document.createElement('small'); small.textContent=lead.company+' · '+lead.service; who.append(strong,small);
      const priority=document.createElement('td'); const badge=document.createElement('span'); badge.className='priority-badge '+(lead.priority==='Priority'?'priority-high':'priority-normal'); badge.textContent=lead.priority; priority.append(badge);
      const action=document.createElement('td'); const btn=document.createElement('button'); btn.type='button'; btn.className='table-action'; btn.dataset.leadId=lead.id; btn.textContent=lead.status==='Contacted'?'Contacted ✓':'Mark contacted'; action.append(btn);
      tr.append(who,priority,action); leadBody.append(tr);
    });
  };
  if (leadForm) {
    leadForm.addEventListener('submit', event => {
      event.preventDefault(); if (!leadForm.reportValidity()) return;
      const data=new FormData(leadForm);
      const budget=Number(data.get('budget')); const timing=String(data.get('timing'));
      let score=0; if (budget>=3) score+=3; else if (budget===2) score+=2; if (timing==='soon') score+=3; else if (timing==='quarter') score+=2;
      if (/automation|crm|support/i.test(String(data.get('service')))) score+=1;
      const lead={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),name:String(data.get('name')),email:String(data.get('email')),company:String(data.get('company')),service:String(data.get('service')),priority:score>=5?'Priority':'Standard',score,status:'Awaiting follow-up',createdAt:new Date().toISOString()};
      const leads=read(LEADS_KEY); leads.push(lead);
      if (!write(LEADS_KEY,leads)) { leadStatus.textContent='Browser storage is unavailable. This record could not be saved.'; return; }
      leadStatus.textContent=lead.priority+' lead added. Suggested next step: '+(lead.priority==='Priority'?'assign to sales for prompt review.':'send an initial discovery follow-up.');
      leadForm.reset(); renderLeads();
    });
  }
  if (leadBody) leadBody.addEventListener('click', event => {
    const btn=event.target.closest('[data-lead-id]'); if(!btn) return;
    const leads=read(LEADS_KEY).map(x=>x.id===btn.dataset.leadId?{...x,status:'Contacted'}:x);
    write(LEADS_KEY,leads); renderLeads();
    if(leadStatus) leadStatus.textContent='Demo status updated. No message was sent.';
  });
  const clearLeads=document.getElementById('clear-leads');
  if(clearLeads) clearLeads.addEventListener('click',()=>{localStorage.removeItem(LEADS_KEY);renderLeads();if(leadStatus)leadStatus.textContent='Demo lead data cleared from this browser.';});
  renderLeads();

  /* Demo 02: Curated knowledge retrieval with human escalation */
  const knowledge=[
    {keys:['assessment','audit','discovery','review'],answer:'An AI Automation Assessment maps your current process, identifies suitable automation opportunities, reviews the tools involved and produces a prioritised implementation roadmap. Scope and fees are agreed after discovery.'},
    {keys:['whatsapp','message','messaging'],answer:'CiteAnvil can design WhatsApp workflows for enquiry capture, customer updates and support triage. A production deployment requires an approved WhatsApp Business Platform setup, secure credentials and agreed message templates.'},
    {keys:['price','pricing','cost','fee','budget'],answer:'Automation projects are scoped to the workflow, integrations, complexity and support requirements. We do not publish a one-size-fits-all automation price. The first step is to define the process and implementation boundaries.'},
    {keys:['data','privacy','security','secure','retention'],answer:'Production systems should use least-privilege access, secure server-side credentials, agreed data retention, appropriate logging and human approval for consequential actions. Specific controls are documented during solution design.'},
    {keys:['crm','sales','lead','follow'],answer:'A lead workflow can capture enquiries, validate required fields, apply agreed qualification rules, create a CRM record, assign an owner and schedule follow-up. The CRM and exact fields are selected during discovery.'},
    {keys:['support','assistant','chatbot','agent'],answer:'A support assistant can answer approved questions from a controlled knowledge base, collect context and route uncertain or sensitive requests to a human. Production AI behaviour is tested against the client's approved content.'},
    {keys:['timeline','time','how long','duration'],answer:'Delivery time depends on the number of workflows, connected systems, approvals and testing requirements. We confirm a realistic schedule after mapping the current process.'},
    {keys:['service','offer','what do you do'],answer:'CiteAnvil works across AI Search Visibility and AI Automation & Business Systems. Automation services include AI assistants, lead and CRM workflows, customer experience automation, document processing and application integrations.'}
  ];
  const chat=document.getElementById('chat-messages');
  const supportForm=document.getElementById('support-form');
  const questionInput=document.getElementById('support-question');
  const ticketBox=document.getElementById('support-tickets');
  const appendBubble=(text,who)=>{const div=document.createElement('div');div.className='chat-bubble '+who;div.textContent=text;chat.append(div);chat.scrollTop=chat.scrollHeight;};
  const renderTickets=()=>{if(!ticketBox)return;const tickets=read(TICKETS_KEY);ticketBox.replaceChildren();if(!tickets.length){const p=document.createElement('p');p.className='empty-state';p.textContent='No escalations yet.';ticketBox.append(p);return;}tickets.slice().reverse().forEach(t=>{const item=document.createElement('article');item.className='ticket-item';const strong=document.createElement('strong');strong.textContent='Escalation '+t.id;const p=document.createElement('p');p.textContent=t.question;const small=document.createElement('small');small.textContent=new Date(t.createdAt).toLocaleString();item.append(strong,p,small);ticketBox.append(item);});};
  const answerQuestion=(question)=>{const normalized=question.toLowerCase();let best=null,bestScore=0;knowledge.forEach(item=>{let score=0;item.keys.forEach(key=>{if(normalized.includes(key))score+=key.includes(' ')?2:1;});if(score>bestScore){best=item;bestScore=score;}});if(best&&bestScore>0){appendBubble(best.answer,'assistant');}else{appendBubble('I cannot find a sufficiently reliable answer in the approved demonstration knowledge base. I have flagged this as a human follow-up request rather than guessing.','assistant');const tickets=read(TICKETS_KEY);tickets.push({id:'CA-'+String(tickets.length+1).padStart(3,'0'),question,createdAt:new Date().toISOString()});write(TICKETS_KEY,tickets);renderTickets();}};
  if(supportForm)supportForm.addEventListener('submit',event=>{event.preventDefault();const question=questionInput.value.trim();if(!question)return;appendBubble(question,'visitor');questionInput.value='';answerQuestion(question);});
  document.querySelectorAll('[data-question]').forEach(btn=>btn.addEventListener('click',()=>{questionInput.value=btn.dataset.question;supportForm.requestSubmit();}));
  const resetChat=document.getElementById('reset-chat');if(resetChat)resetChat.addEventListener('click',()=>{chat.replaceChildren();appendBubble('Hello. I can answer questions about CiteAnvil\'s AI visibility and automation services. What would you like to know?','assistant');});
  renderTickets();

  /* Demo 03: Deterministic workflow simulator */
  const workflowForm=document.getElementById('workflow-form');
  const execution=document.getElementById('execution-list');
  const state=document.getElementById('workflow-state');
  const result=document.getElementById('workflow-result');
  const renderExecution=(steps)=>{execution.replaceChildren();steps.forEach(step=>{const li=document.createElement('li');li.className='execution-step';const mark=document.createElement('span');mark.className='execution-check';mark.textContent='✓';const content=document.createElement('div');const strong=document.createElement('strong');strong.textContent=step.title;const p=document.createElement('p');p.textContent=step.detail;content.append(strong,p);li.append(mark,content);execution.append(li);});};
  if(workflowForm)workflowForm.addEventListener('submit',event=>{event.preventDefault();if(!workflowForm.reportValidity())return;const data=new FormData(workflowForm);const company=String(data.get('company'));const email=String(data.get('email'));const budget=Number(data.get('budget'));const service=String(data.get('service'));const market=String(data.get('market'));const priority=budget>=5000?'Priority sales queue':'Standard discovery queue';const steps=[{title:'Trigger received',detail:'New enquiry received for '+company+'.'},{title:'Validate required fields',detail:'Company and business email are present. Validation passed.'},{title:'Classify request',detail:service+' request routed for '+market+'.'},{title:'Apply routing condition',detail:'Estimated budget: $'+budget.toLocaleString()+'. Route: '+priority+'.'},{title:'Prepare CRM record',detail:'A sample lead record is ready with contact '+email+'.'},{title:'Assign follow-up',detail:'Suggested owner: '+(budget>=5000?'Senior automation consultant':'Business development queue')+'. Suggested response target: '+(budget>=5000?'1 business day':'2 business days')+'.'},{title:'Notify team',detail:'A simulated internal notification has been added to this execution trace. No email or message was sent.'}];renderExecution(steps);state.textContent='Completed';result.hidden=false;result.textContent='Workflow completed for '+company+'. '+priority+' selected. No external system was changed.';});
  const resetWorkflow=document.getElementById('reset-workflow');if(resetWorkflow)resetWorkflow.addEventListener('click',()=>{execution.replaceChildren();const li=document.createElement('li');li.className='execution-empty';li.textContent='Submit a sample enquiry to see each workflow step.';execution.append(li);state.textContent='Awaiting trigger';result.hidden=true;result.textContent='';});
  const year=document.getElementById('automation-year');if(year)year.textContent=String(new Date().getFullYear());
})();