(()=>{
 'use strict';
 const root=document.querySelector('[data-auth-demo]');
 if(!root)return;
 const flow=root.dataset.authDemo;
 const panels=[...root.querySelectorAll('[data-auth-panel]')];
 const feedback=root.querySelector('[data-auth-feedback]');
 const SAMPLE_EMAIL='learner@example.com',SAMPLE_PASSWORD='ValleyDemo123!',DEMO_CODE='482615';
 let displayName='Demo Learner',pendingEmail='';
 function message(text,error=false){feedback.textContent=text;feedback.hidden=!text;feedback.classList.toggle('is-error',error);}
 function clearPasswords(){
  root.querySelectorAll('.auth-password input').forEach(input=>{input.value='';input.type='password';input.setCustomValidity('');});
  root.querySelectorAll('[data-password-toggle]').forEach(button=>{button.textContent='Show';button.setAttribute('aria-pressed','false');button.setAttribute('aria-label','Show '+root.querySelector(`label[for="${button.dataset.passwordToggle}"]`).textContent.toLowerCase());});
 }
 function show(stage){
  panels.forEach(panel=>{panel.hidden=panel.dataset.authPanel!==stage;});
  const index={credentials:0,verify:1,reset:2,success:flow==='reset'?3:2}[stage];
  root.querySelectorAll('[data-auth-progress]').forEach(item=>{const step=Number(item.dataset.authProgress);item.dataset.state=step<index?'complete':step===index?'current':'waiting';if(step===index)item.setAttribute('aria-current','step');else item.removeAttribute('aria-current');});
  message('');
  const active=panels.find(panel=>!panel.hidden);
  const focus=active.querySelector('input')||active.querySelector('h2');
  focus?.setAttribute('tabindex',focus.tagName==='H2'?'-1':'0');focus?.focus();
 }
 function startVerification(email,name){
  pendingEmail=email;displayName=name||'Demo Learner';
  root.querySelector('[data-auth-email]').textContent=pendingEmail;
  root.querySelector('#auth-code').value='';
  clearPasswords();show('verify');
 }
 function checkPasswords(form){
  const password=form.elements.namedItem('password'),confirm=form.elements.namedItem('confirm');
  confirm.setCustomValidity(password.value===confirm.value?'':'The passwords do not match.');
  return form.reportValidity();
 }
 root.querySelectorAll('[data-auth-submit]').forEach(button=>{button.disabled=false;});
 root.querySelectorAll('[data-auth-form]').forEach(form=>form.addEventListener('submit',event=>{
  event.preventDefault();message('');
  const kind=form.dataset.authForm;
  if(kind==='register'||kind==='reset-password'){
   if(!checkPasswords(form))return;
  }else if(!form.reportValidity())return;
  const data=new FormData(form);
  if(kind==='sign-in'){
   if(String(data.get('email')).trim().toLowerCase()!==SAMPLE_EMAIL||data.get('password')!==SAMPLE_PASSWORD){message('Use the sample login: learner@example.com and ValleyDemo123!',true);return;}
   startVerification(SAMPLE_EMAIL,'Demo Learner');
  }else if(kind==='register'){
   startVerification(String(data.get('email')).trim(),String(data.get('name')).trim());
  }else if(kind==='request-reset'){
   startVerification(String(data.get('email')).trim());
  }else if(kind==='verify'){
   if(data.get('code')!==DEMO_CODE){message('That demo code does not match. Enter 482615.',true);return;}
   form.reset();
   if(flow==='reset')show('reset');
   else{root.querySelector('[data-auth-name]').textContent=displayName;pendingEmail='';show('success');}
  }else if(kind==='reset-password'){
   clearPasswords();pendingEmail='';show('success');
  }
 }));
 root.querySelectorAll('.auth-password input').forEach(input=>input.addEventListener('input',()=>{root.querySelectorAll('input[name="confirm"]').forEach(confirm=>confirm.setCustomValidity(''));message('');}));
 root.querySelectorAll('[data-password-toggle]').forEach(button=>button.addEventListener('click',()=>{
  const input=document.getElementById(button.dataset.passwordToggle),showing=input.type==='password';
  input.type=showing?'text':'password';button.textContent=showing?'Hide':'Show';button.setAttribute('aria-pressed',String(showing));
  button.setAttribute('aria-label',(showing?'Hide ':'Show ')+root.querySelector(`label[for="${input.id}"]`).textContent.toLowerCase());
 }));
 root.querySelector('[data-auth-fill]')?.addEventListener('click',()=>{root.querySelector('#auth-email').value=SAMPLE_EMAIL;root.querySelector('#auth-password').value=SAMPLE_PASSWORD;message('Demo details filled in. Select Sign in to continue.');});
 root.querySelector('[data-auth-resend]')?.addEventListener('click',()=>{root.querySelector('#auth-code').value='';message('Your demo code is 482615. No email was sent.');root.querySelector('#auth-code').focus();});
 root.querySelector('[data-auth-back]')?.addEventListener('click',()=>{pendingEmail='';root.querySelector('[data-auth-email]').textContent='';show('credentials');});
 root.querySelector('[data-auth-restart]')?.addEventListener('click',()=>{
  root.querySelectorAll('form').forEach(form=>form.reset());clearPasswords();pendingEmail='';displayName='Demo Learner';root.querySelector('[data-auth-email]').textContent='';show('credentials');message(flow==='reset'?'Ready to try the reset again.':'You are signed out of this demo.');
 });
})();
