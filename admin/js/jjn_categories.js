/**
 * 姓名：冀佳宁  学号：24002120625  时间：2026-12
 * 分类管理脚本：列表/搜索/新增/编辑/删除
 */
'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const tbody = document.getElementById('jjnTableBody');
  const state = { kw: '', page: 1 };
  let editId = 0;

  const modalMask = document.getElementById('jjnModalMask');
  const modalTitle = document.getElementById('jjnModalTitle');
  const form = document.getElementById('jjnCategoryForm');
  const formErr = document.getElementById('jjnCategoryFormErr');

  // 分类数据一次性返回（数量少），前端本地分页展示
  let allCats = [];

  async function jjnLoad() {
    const res = await jjnApi.get(`/api/admin/categories?kw=${encodeURIComponent(state.kw)}`);
    if (res.code !== 0) return;
    allCats = res.data;
    const size = 8;
    const maxPage = Math.max(1, Math.ceil(allCats.length / size));
    state.page = Math.min(state.page, maxPage);
    const list = allCats.slice((state.page - 1) * size, state.page * size);
    tbody.innerHTML = list.map(c => `
      <tr>
        <td>${c.id}</td>
        <td class="jjn_td_name">${jjnEsc(c.name)}</td>
        <td><span class="jjn_badge">${c.shop_count} 家</span></td>
        <td>${c.sort}</td>
        <td>
          <div class="jjn_op_btns">
            <button class="jjn_op_btn jjn_op_edit" data-jjn-edit="${c.id}">编辑</button>
            <button class="jjn_op_btn jjn_op_del" data-jjn-del="${c.id}" data-jjn-name="${jjnEsc(c.name)}">删除</button>
          </div>
        </td>
      </tr>`).join('');
    document.getElementById('jjnPageInfo').textContent = jjnPageText(state.page, allCats.length, size);
    document.getElementById('jjnPrevPage').disabled = state.page <= 1;
    document.getElementById('jjnNextPage').disabled = state.page >= maxPage;
  }

  document.getElementById('jjnSearchBtn').addEventListener('click', () => {
    state.kw = document.getElementById('jjnSearchKw').value.trim();
    state.page = 1;
    jjnLoad();
  });
  document.getElementById('jjnPrevPage').addEventListener('click', () => { state.page--; jjnLoad(); });
  document.getElementById('jjnNextPage').addEventListener('click', () => { state.page++; jjnLoad(); });

  // 弹窗
  function jjnOpenModal(cat) {
    editId = cat ? cat.id : 0;
    modalTitle.textContent = cat ? '编辑分类' : '新增分类';
    formErr.textContent = '';
    document.getElementById('jjnCategoryName').value = cat?.name || '';
    document.getElementById('jjnCategorySort').value = cat?.sort ?? 0;
    modalMask.classList.add('jjn_show');
  }
  document.getElementById('jjnAddBtn').addEventListener('click', () => jjnOpenModal(null));
  document.getElementById('jjnModalCancel').addEventListener('click', () => modalMask.classList.remove('jjn_show'));
  modalMask.addEventListener('click', e => { if (e.target === modalMask) modalMask.classList.remove('jjn_show'); });

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const name = document.getElementById('jjnCategoryName').value.trim();
    if (!name) return (formErr.textContent = '分类名称不能为空');
    const sort = +document.getElementById('jjnCategorySort').value || 0;
    const res = editId
      ? await jjnApi.put(`/api/admin/categories/${editId}`, { name, sort })
      : await jjnApi.post('/api/admin/categories', { name, sort });
    if (res.code === 0) {
      modalMask.classList.remove('jjn_show');
      jjnLoad();
    } else {
      formErr.textContent = res.message;
    }
  });

  tbody.addEventListener('click', async e => {
    const editBtn = e.target.closest('[data-jjn-edit]');
    const delBtn = e.target.closest('[data-jjn-del]');
    if (editBtn) {
      const cat = allCats.find(c => c.id === +editBtn.dataset.jjnEdit);
      if (cat) jjnOpenModal(cat);
    }
    if (delBtn && jjnConfirmDel(delBtn.dataset.jjnName)) {
      const res = await jjnApi.del(`/api/admin/categories/${delBtn.dataset.jjnDel}`);
      if (res.code === 0) jjnLoad();
      else alert(res.message); // 如"该分类下还有店铺，无法删除"
    }
  });

  jjnLoad();
});
