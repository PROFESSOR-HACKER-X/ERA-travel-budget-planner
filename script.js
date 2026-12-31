function toast(m){var t=document.getElementById('toast');t.textContent=m;t.classList.add('show');setTimeout(function(){t.classList.remove('show')},2200);}

var CATEGORIES=['Transport','Stay','Food','Activities','Shopping','Other'];
function computeTotals(trip,items){
 var planned=0,actual=0,byCat={};
 CATEGORIES.forEach(function(c){byCat[c]={planned:0,actual:0};});
 items.forEach(function(it){planned+=+it.planned||0;actual+=+it.actual||0;if(!byCat[it.category])byCat[it.category]={planned:0,actual:0};byCat[it.category].planned+=+it.planned||0;byCat[it.category].actual+=+it.actual||0;});
 var budget=+trip.budget||0,days=Math.max(1,+trip.days||1);
 return {planned:planned,actual:actual,remaining:budget-actual,plannedRemaining:budget-planned,perDay:budget/days,spentPerDay:actual/days,percentUsed:budget?actual/budget*100:0,overBudget:actual>budget,overPlanned:planned>budget,byCategory:byCat};
}
if(typeof document!=='undefined'){
var state={trip:{name:'',budget:0,days:1},items:[],editId:null};
try{var saved=JSON.parse(localStorage.getItem('era-travel-budget')||'null');if(saved&&saved.trip)state.trip=saved.trip;if(saved&&saved.items)state.items=saved.items;}catch(e){}
function fmt(n){return 'Rs '+Math.round(n).toLocaleString();}
function persist(){localStorage.setItem('era-travel-budget',JSON.stringify({trip:state.trip,items:state.items}));}
function render(){
 document.getElementById('tripName').value=state.trip.name||'';
 document.getElementById('budget').value=state.trip.budget||'';
 document.getElementById('days').value=state.trip.days||'';
 var t=computeTotals(state.trip,state.items);
 document.getElementById('stBudget').textContent=fmt(state.trip.budget||0);
 document.getElementById('stPlanned').textContent=fmt(t.planned);
 document.getElementById('stActual').textContent=fmt(t.actual);
 document.getElementById('stRemaining').textContent=fmt(t.remaining);
 document.getElementById('stPerDay').textContent=fmt(t.perDay);
 var warn=document.getElementById('warn');
 if(t.overBudget){warn.textContent='Warning: You are over budget by '+fmt(t.actual-state.trip.budget)+'.';warn.style.color='#ff9b9b';}
 else if(t.overPlanned){warn.textContent='Warning: Planned expenses exceed your budget by '+fmt(t.planned-state.trip.budget)+'.';warn.style.color='#ffd28a';}
 else{warn.textContent=state.trip.budget?'You are within budget. Keep it up.':'';warn.style.color='#9fe8b4';}
 document.getElementById('budgetBar').style.width=Math.min(100,t.percentUsed)+'%';
 document.getElementById('budgetPct').textContent=t.percentUsed.toFixed(1)+'% of budget spent.';
 var bd=document.getElementById('breakdown');bd.innerHTML='';
 CATEGORIES.forEach(function(c){var v=t.byCategory[c];var pct=t.actual?v.actual/t.actual*100:0;
  var row=document.createElement('div');row.style.margin='10px 0';
  row.innerHTML='<div style="display:flex;justify-content:space-between;gap:10px"><b></b><span class="muted"></span></div><div class="bar"><i></i></div>';
  row.querySelector('b').textContent=c;
  row.querySelector('span').textContent=fmt(v.actual)+' spent / '+fmt(v.planned)+' planned ('+pct.toFixed(0)+'%)';
  row.querySelector('i').style.width=pct+'%';
  bd.appendChild(row);});
 var box=document.getElementById('items');box.innerHTML='';
 document.getElementById('emptyMsg').style.display=state.items.length?'none':'block';
 state.items.forEach(function(it){
  var div=document.createElement('div');div.className='item';
  div.innerHTML='<h3></h3><span class="pill"></span><p class="muted"></p>';
  div.querySelector('h3').textContent=it.name;
  div.querySelector('.pill').textContent=it.category;
  div.querySelector('p').textContent='Planned: '+fmt(it.planned)+'  |  Actual: '+fmt(it.actual)+((+it.actual>+it.planned)?'  |  Over plan by '+fmt(it.actual-it.planned):'');
  var row=document.createElement('div');row.className='row';
  var ed=document.createElement('button');ed.textContent='Edit';ed.className='ghost';
  ed.onclick=function(){state.editId=it.id;document.getElementById('formTitle').textContent='Edit Expense';document.getElementById('addBtn').textContent='Save Changes';document.getElementById('cancelEdit').style.display='block';
   document.getElementById('itemName').value=it.name;document.getElementById('itemCat').value=it.category;document.getElementById('itemPlanned').value=it.planned;document.getElementById('itemActual').value=it.actual;
   window.scrollTo({top:0,behavior:'smooth'});};
  var del=document.createElement('button');del.textContent='Delete';del.className='danger';
  del.onclick=function(){state.items=state.items.filter(function(x){return x.id!==it.id});persist();render();toast('Item deleted');};
  row.appendChild(ed);row.appendChild(del);div.appendChild(row);box.appendChild(div);});
}
function resetForm(){state.editId=null;document.getElementById('formTitle').textContent='Add Expense';document.getElementById('addBtn').textContent='Add Item';document.getElementById('cancelEdit').style.display='none';
 document.getElementById('itemName').value='';document.getElementById('itemPlanned').value='';document.getElementById('itemActual').value='';}
document.getElementById('saveTrip').onclick=function(){
 state.trip={name:document.getElementById('tripName').value.trim(),budget:+document.getElementById('budget').value||0,days:Math.max(1,+document.getElementById('days').value||1)};
 persist();render();toast('Trip saved');};
document.getElementById('addBtn').onclick=function(){
 var name=document.getElementById('itemName').value.trim();
 if(!name){toast('Please enter an item name');return;}
 var data={name:name,category:document.getElementById('itemCat').value,planned:+document.getElementById('itemPlanned').value||0,actual:+document.getElementById('itemActual').value||0};
 if(state.editId){state.items=state.items.map(function(x){return x.id===state.editId?Object.assign({},x,data):x;});toast('Item updated');}
 else{data.id=Date.now()+Math.random();state.items.push(data);toast('Item added');}
 persist();resetForm();render();};
document.getElementById('cancelEdit').onclick=resetForm;
document.getElementById('sampleBtn').onclick=function(){
 state.trip={name:'Northern Areas Tour',budget:120000,days:5};
 state.items=[
  {id:1,name:'Bus tickets',category:'Transport',planned:18000,actual:17500},
  {id:2,name:'Hotel 4 nights',category:'Stay',planned:32000,actual:30000},
  {id:3,name:'Meals',category:'Food',planned:20000,actual:8500},
  {id:4,name:'Boat ride and entry tickets',category:'Activities',planned:12000,actual:4000},
  {id:5,name:'Souvenirs',category:'Shopping',planned:10000,actual:0},
  {id:6,name:'Emergency reserve',category:'Other',planned:8000,actual:0}];
 persist();render();toast('Sample data loaded');};
document.getElementById('clearBtn').onclick=function(){
 if(!confirm('Clear trip and all expenses?'))return;
 state.trip={name:'',budget:0,days:1};state.items=[];persist();resetForm();render();toast('All data cleared');};
render();
}
if(typeof module!=='undefined'&&module.exports){module.exports={computeTotals:computeTotals,CATEGORIES:CATEGORIES};}
