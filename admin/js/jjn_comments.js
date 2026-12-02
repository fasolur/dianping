/**
 * 姓名：冀佳宁  学号：24002120625  时间：2026-12
 * 使用大模型：GLM（Trae 内置）
 * 评论管理脚本：列表/搜索/分页/新增/编辑/删除
 */
'use strict';

// 主要功能：初始化评论管理——列表加载、搜索分页、新增编辑删除
document.addEventListener('DOMContentLoaded', () => {
  const tbody = document.getElementById('jjnTableBody');
  const state = { kw: '', page: 1, size: 8, total: 0 };
  let editId = 0;
  let meta = { shops: [], users: [] };

  const modalMask = document.getElementById('jjnModalMask');
  const form = document.getElementById('jjnCommentForm');
  const formErr = document.getElementById('jjnCommentFormErr');

  // 主要功能：按关键词和页码请求评论列表并渲染表格与分页
  async function jjnLoad() {
    const res = await jjnApi.get(`/api/admin/comments?kw=${encodeURIComponent(state.kw)}&page=${state.page}&size=${state.size}`);
    if (res.code !== 0) return;
    state.total = res.data.total;
    tbody.innerHTML = res.data.list.map(c => `
      <tr>
        <td>${c.id}</td>
        <td class="jjn_td_name">${jjnEsc(c.shop_name)}</td>
        <td>${jjnEsc(c.username)}</td>
        <td><span class="jjn_stars" style="color:#ffaa00">${'★'.repeat(c.rating)}</span></td>
        <td class="jjn_td_content" title="${jjnEsc(c.content)}">${jjnEsc(c.content)}</td>
        <td>${jjnDate(c.created_at)}</td>
        <td>
          <div class="jjn_op_btns">
            <button class="jjn_op_btn jjn_op_edit" data-jjn-edit="${c.id}">编辑</button>
            <button class="jjn_op_btn jjn_op_del" data-jjn-del="${c.id}" data-jjn-name="评论#${c.id}">删除</button>
          </div>
        </td>
      </tr>`).join('');
    document.getElementById('jjnPageInfo').textContent = jjnPageText(state.page, state.total, state.size);
    document.getElementById('jjnPrevPage').disabled = state.page <= 1;
    document.getElementById('jjnNextPage').disabled = state.page >= Math.ceil(state.total / state.size);
  }

  document.getElementById('jjnSearchBtn').addEventListener('click', () => {
    state.kw = document.getElementById('jjnSearchKw').value.trim();
    state.page = 1;
    jjnLoad();
  });
  document.getElementById('jjnSearchKw').addEventListener('keydown', e => {
    if (e.key === 'Enter') document.getElementById('jjnSearchBtn').click();
  });
  document.getElementById('jjnPrevPage').addEventListener('click', () => { state.page--; jjnLoad(); });
  document.getElementById('jjnNextPage').addEventListener('click', () => { state.page++; jjnLoad(); });

  // 主要功能：打开弹窗——首次加载店铺/用户下拉数据，编辑时回填评论
  async function jjnOpenModal(cmt) {
    editId = cmt ? cmt.id : 0;
    document.querySelector('.jjn_modal_title').textContent = cmt ? '编辑评论' : '新增评论';
    formErr.textContent = '';
    if (!meta.shops.length) {
      const res = await jjnApi.get('/api/admin/meta');
      if (res.code === 0) meta = res.data;
      document.getElementById('jjnCommentShop').innerHTML =
        meta.shops.map(s => `<option value="${s.id}">${jjnEsc(s.name)}</option>`).join('');
      document.getElementById('jjnCommentUser').innerHTML =
        meta.users.map(u => `<option value="${u.id}">${jjnEsc(u.nickname || u.username)}</option>`).join('');
    }
    if (cmt) {
      document.getElementById('jjnCommentShop').value = cmt.shop_id;
      document.getElementById('jjnCommentRating').value = cmt.rating;
      document.getElementById('jjnCommentText').value = cmt.content;
    } else {
      document.getElementById('jjnCommentRating').value = 5;
      document.getElementById('jjnCommentText').value = '';
    }
    modalMask.classList.add('jjn_show');
  }
  document.getElementById('jjnAddBtn').addEventListener('click', () => jjnOpenModal(null));
  document.getElementById('jjnModalCancel').addEventListener('click', () => modalMask.classList.remove('jjn_show'));
  modalMask.addEventListener('click', e => { if (e.target === modalMask) modalMask.classList.remove('jjn_show'); });

  // 主要功能：提交评论表单——按 editId 决定调用新增或编辑接口
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const content = document.getElementById('jjnCommentText').value.trim();
    if (!content) return (formErr.textContent = '评价内容不能为空');
    const rating = Math.min(5, Math.max(1, +document.getElementById('jjnCommentRating').value || 5));
    let res;
    if (editId) {
      res = await jjnApi.put(`/api/admin/comments/${editId}`, { content, rating });
    } else {
      res = await jjnApi.post('/api/admin/comments', {
        shop_id: +document.getElementById('jjnCommentShop').value,
        user_id: +document.getElementById('jjnCommentUser').value,
        content, rating
      });
    }
    if (res.code === 0) {
      modalMask.classList.remove('jjn_show');
      jjnLoad();
    } else {
      formErr.textContent = res.message;
    }
  });

  // 主要功能：表格内编辑/删除按钮的事件委托处理
  tbody.addEventListener('click', async e => {
    const editBtn = e.target.closest('[data-jjn-edit]');
    const delBtn = e.target.closest('[data-jjn-del]');
    if (editBtn) {
      const id = +editBtn.dataset.jjnEdit;
      const res = await jjnApi.get(`/api/admin/comments?page=1&size=50`);
      const cmt = res.data?.list.find(c => c.id === id);
      if (cmt) jjnOpenModal(cmt);
    }
    if (delBtn && jjnConfirmDel(delBtn.dataset.jjnName)) {
      const res = await jjnApi.del(`/api/admin/comments/${delBtn.dataset.jjnDel}`);
      if (res.code === 0) jjnLoad();
      else alert(res.message);
    }
  });

  jjnLoad();
});
