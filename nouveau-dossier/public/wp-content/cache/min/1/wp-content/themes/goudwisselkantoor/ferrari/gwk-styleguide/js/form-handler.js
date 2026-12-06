document.querySelectorAll('.js-form').forEach((form)=>{form.noValidate=!0;form.addEventListener('submit',async(e)=>{if(form.classList.contains('loading'))return
e.preventDefault()
const currentForm=e.target;const textErrors=(currentForm.querySelector('#errors')!==null&&currentForm.querySelector('#errors')!==undefined);let clientErrors=[];if(textErrors){currentForm.querySelector('#errors').innerHTML=''}
Array.from(currentForm.querySelectorAll('.form-error')).forEach(el=>el.classList.remove('form-error'));currentForm.querySelectorAll('[required]').forEach(field=>{let hasError=!1;const fieldType=field.type?field.type.toLowerCase():(field.tagName.toLowerCase());if(fieldType==='checkbox'||fieldType==='radio'){if(!field.checked){if(fieldType==='radio'&&currentForm.querySelector(`[name="${field.name}"]:checked`)){return}
hasError=!0}}else if(field.value===undefined||!field.value.trim()){hasError=!0}
if(hasError){clientErrors.push(field);let targetParent=field;let foundFormGroup=!1;for(let i=0;i<5&&targetParent&&targetParent!==currentForm;i++){targetParent=targetParent.parentNode;if(targetParent&&targetParent.classList.contains('form-group')){foundFormGroup=!0;break}}
if(foundFormGroup&&targetParent){targetParent.classList.add('form-error')}
field.classList.add('form-error')}});if(clientErrors.length>0){clientErrors[0].focus();return}
let endpoint=window.ajax_url
let data=new FormData(currentForm)
data.append("action",'save_form');const urlParams=new URLSearchParams(window.location.search);const utmTags=['utm_campaign','utm_medium','utm_source','utm_term','utm_content'];utmTags.forEach(tag=>{if(urlParams.has(tag)){data.append(tag,urlParams.get(tag))}});currentForm.classList.add('loading')
let output=(await(await fetch(endpoint,{method:'POST',body:data})).json())
if(output.errors){currentForm.classList.remove('loading')
if(typeof output.errors==='object'){Object.keys(output.errors).forEach(el=>{const errorField=currentForm.querySelector('[name="'+el+'"]');if(errorField){let targetParent=errorField;let foundFormGroup=!1;for(let i=0;i<5&&targetParent&&targetParent!==currentForm;i++){targetParent=targetParent.parentNode;if(targetParent&&targetParent.classList.contains('form-group')){foundFormGroup=!0;break}}
if(foundFormGroup&&targetParent){targetParent.classList.add('form-error')}
errorField.classList.add('form-error')}
if(textErrors){currentForm.querySelector('#errors').innerHTML+='<p class = "text--rood">'+output.errors[el]+'</p>'}})}else{if(textErrors){if(typeof output.errors==='string'){output.errors=[output.errors]}
currentForm.querySelector('#errors').innerHTML='<p class = "text--rood">'+output.errors.join('<br>')+'</p>'}}}else{const succesEvent=new CustomEvent("formSuccesEvent",{detail:{output}});document.dispatchEvent(succesEvent);if(currentForm.classList.contains('form-contactformulier')){window.dataLayer=window.dataLayer||[];window.dataLayer.push({'event':'contact_form_submit'})}
if(currentForm.dataset.thanksurl.length<2){currentForm.classList.add('loading--succes')}else{console.log('Set location to: '+currentForm.dataset.thanksurl)
window.location=currentForm.dataset.thanksurl}}})})