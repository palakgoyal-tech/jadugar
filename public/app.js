const form = document.querySelector('#expense-form');
const list = document.querySelector('#expenses');
const notice = document.querySelector('#notice');
let allExpenses = [];
const money = value => new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR'}).format(value);
async function loadExpenses(){
  try{
    const res=await fetch('/api/expenses'); if(!res.ok) throw new Error('Could not load expenses');
    allExpenses=await res.json(); render();
  }catch(err){notice.textContent='Cannot reach the server. Check that the app and MongoDB are running.';}
}
function render(){
  const q=document.querySelector('#search').value.toLowerCase();
  const visible=allExpenses.filter(e=>e.title.toLowerCase().includes(q)||e.category.toLowerCase().includes(q));
  document.querySelector('#total').textContent=money(allExpenses.reduce((sum,e)=>sum+e.amount,0));
  document.querySelector('#count').textContent=allExpenses.length;
  list.innerHTML=visible.map(e=>`<div class="expense"><div><strong>${escapeHtml(e.title)}</strong><small>${escapeHtml(e.category)} · ${new Date(e.date).toLocaleDateString()}</small></div><strong>${money(e.amount)}</strong><button data-id="${e._id}">Delete</button></div>`).join('')||'<p class="muted">No expenses yet. Add your first one above.</p>';
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
form.addEventListener('submit',async e=>{
  e.preventDefault(); notice.textContent='';
  const data=Object.fromEntries(new FormData(form));
  try{const res=await fetch('/api/expenses',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
    const result=await res.json(); if(!res.ok) throw new Error(result.error||'Could not save');
    form.reset(); await loadExpenses();
  }catch(err){notice.textContent=err.message;}
});
list.addEventListener('click',async e=>{
  const id=e.target.dataset.id;if(!id)return;
  const res=await fetch(`/api/expenses/${id}`,{method:'DELETE'});if(res.ok)loadExpenses();else notice.textContent='Could not delete expense.';
});
document.querySelector('#search').addEventListener('input',render);
loadExpenses();
