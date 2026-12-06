window.RichSelect=function(id,data,options={}){let rs={main:null,inputElement:null,listElement:null,listTemplate:null,selectedValue:null,data,options,init(id){this.main=document.querySelector(`#${id}`)
let outputElement=this.main.dataset.output||this.options.output||".rich-select__list"
this.inputElement=this.main.querySelector('.rich-select__input')
this.valueElement=this.main.querySelector('.rich-select__value')
this.listElement=this.main.querySelector(outputElement)
this.listTemplate=this.main.querySelector(outputElement+' template')
this.updateList()
this.inputElement.addEventListener("input",()=>{this.updateList()});this.inputElement.addEventListener("keypress",(e)=>{if(e.key==="Enter"){e.preventDefault()
this.select(Array.from(this.listElement.children)[0]?.dataset?.value||0)}
this.updateList()})},updateList(){let value=this.inputElement.value.toLowerCase();let filterKey=this.inputElement.dataset.filter||this.options.filter||""
let filterOutput=this.inputElement.dataset.filterOutput||this.options.filterOutput||!1
let data=[]
if(filterOutput&&filterOutput===!0){data=[...this.data.filter(x=>x[filterKey].toLowerCase().indexOf(value)!==-1)]}else{data=[...this.data.filter(x=>x[filterKey].toLowerCase().indexOf(value)!==-1),...this.data.filter(x=>x[filterKey].toLowerCase().indexOf(value)===-1)]}
let tpl=this.listTemplate.innerHTML
let output=''
data.forEach((el)=>{let keys=Object.keys(el)
let tempTpl=String(tpl);keys.forEach((k)=>{tempTpl=tempTpl.split("{{"+k+"}}").join(el[k])})
output+=tempTpl})
if(data.length===0){this.listElement.innerHTML='<p style = "text-align:center;column-span: all;">Geen resultaten voor: '+value.replace(/(<([^>]+)>)/gi,"")+'</p>'}else{this.listElement.innerHTML=output}
this.listElement.scrollTop=0},select(id){let idKey=this.inputElement.dataset.id||"id:int"
let idFormat=idKey.split(":")[1]||"int"
idFormat=(idFormat==="string")?"string":"int"
let filterKey=this.inputElement.dataset.filter||this.options.filter||""
let displayKey=this.inputElement.dataset.display||this.options.display||filterKey
this.valueElement.value=id
if(idFormat==="string"){this.inputElement.value=this.data.find(x=>x.id===id)[displayKey]}else{this.inputElement.value=this.data.find(x=>parseInt(x.id)===parseInt(id))[displayKey]}
this.updateList()
this.inputElement.blur()}}
rs.init(id,options)
return rs}