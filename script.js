const STORAGE_KEY = 'debtors_v1'

function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2,8) }

function loadDebtors(){
  try{
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
  }catch(e){return []}
}

function saveDebtors(list){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
}

function formatDate(d){ if(!d) return ''; const dt = new Date(d); return dt.toLocaleDateString(); }

function render(){
  const tbody = document.querySelector('#debtor-table tbody')
  const list = loadDebtors()
  tbody.innerHTML = ''
  list.forEach(item => {
    const tr = document.createElement('tr')
    tr.innerHTML = `
      <td>${escapeHtml(item.name)}</td>
      <td>${Number(item.amount).toLocaleString('vi-VN')}</td>
      <td>${escapeHtml(item.reason||'')}</td>
      <td>${formatDate(item.date)}</td>
      <td>
        <button data-id="${item.id}" class="edit">Sửa</button>
        <button data-id="${item.id}" class="delete">Xóa</button>
      </td>
    `
    tbody.appendChild(tr)
  })
}

function escapeHtml(s){ return String(s||'').replace(/[&<>"']/g, c=>({
  '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;"
}[c])) }

function addOrUpdateFromForm(e){
  e && e.preventDefault()
  const name = document.getElementById('name').value.trim()
  const amount = Number(document.getElementById('amount').value || 0)
  const reason = document.getElementById('reason').value.trim()
  const date = document.getElementById('date').value || ''
  if(!name || amount<=0){ alert('Vui lòng nhập tên và số tiền lớn hơn 0'); return }

  const list = loadDebtors()
  const editingId = document.getElementById('debtor-form').dataset.editing
  if(editingId){
    const idx = list.findIndex(x=>x.id===editingId)
    if(idx>=0){ list[idx] = { ...list[idx], name, amount, reason, date } }
    delete document.getElementById('debtor-form').dataset.editing
    document.getElementById('cancel-edit').classList.add('hidden')
  }else{
    list.push({ id: uid(), name, amount, reason, date })
  }
  saveDebtors(list)
  document.getElementById('debtor-form').reset()
  render()
}

function handleTableClick(e){
  const id = e.target.dataset.id
  if(!id) return
  if(e.target.classList.contains('delete')){
    if(!confirm('Xác nhận xóa con nợ này?')) return
    let list = loadDebtors()
    list = list.filter(x=>x.id!==id)
    saveDebtors(list)
    render()
  }else if(e.target.classList.contains('edit')){
    const list = loadDebtors()
    const item = list.find(x=>x.id===id)
    if(!item) return
    document.getElementById('name').value = item.name
    document.getElementById('amount').value = item.amount
    document.getElementById('reason').value = item.reason || ''
    document.getElementById('date').value = item.date || ''
    document.getElementById('debtor-form').dataset.editing = id
    document.getElementById('cancel-edit').classList.remove('hidden')
  }
}

function init(){
  document.getElementById('debtor-form').addEventListener('submit', addOrUpdateFromForm)
  document.getElementById('debtor-table').addEventListener('click', handleTableClick)
  document.getElementById('cancel-edit').addEventListener('click', ()=>{
    document.getElementById('debtor-form').reset()
    delete document.getElementById('debtor-form').dataset.editing
    document.getElementById('cancel-edit').classList.add('hidden')
  })
  render()
}

document.addEventListener('DOMContentLoaded', init)
