/**
 * 姓名：冀佳宁  学号：24002120625  时间：2026-12
 * 使用大模型：GLM（Trae 内置）
 * 用户管理脚本：列表/搜索/分页/新增/编辑（可重置密码）/删除
 */
'use strict';

// 主要功能：初始化用户管理——列表加载、搜索分页、新增编辑删除
document.addEventListener('DOMContentLoaded', () => {
  const tbody = document.getElementById('jjnTableBody');
  const state = { kw: '', page: 1, size: 8, total: 0 };
  let editId = 0;

  const modalMask = document.getElementById('jjnModalMask');
  const modalTitle = document.querySelector('.jjn_modal_title');
  const form = document.getElementById('jjnUserForm');
  const formErr = document.getElementById('jjnUserFormErr');

  // 主要功能：按关键词和页码请求用户列表并渲染表格与分页
  async function jjnLoad() {
    const res = await jjnApi.get(`/api/admin/users?kw=${encodeURIComponent(state.kw)}&page=${state.page}&size=${state.size}`);
    if (res.code !== 0) return;
    state.total = res.data.total;
    tbody.innerHTML = res.data.list.map(u => `
      <tr>
        <td>${u.id}</td>
        <td class="jjn_td_name">${jjnEsc(u.username)}</td>
        <td>${jjnEsc(u.nickname)}</td>
        <td>${jjnEsc(u.phone) || '—'}</td>
        <td><span class="jjn_badge ${u.role === 'admin' ? 'jjn_badge_admin' : ''}">${u.role === 'admin' ? '管理员' : '用户'}</span></td>
        <td>${jjnDate(u.created_at)}</td>
        <td>
          <div class="jjn_op_btns">
            <button class="jjn_op_btn jjn_op_edit" data-jjn-edit="${u.id}">编辑</button>
            <button class="jjn_op_btn jjn_op_del" data-jjn-del="${u.id}" data-jjn-name="${jjnEsc(u.username)}">删除</button>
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

  // 主要功能：打开弹窗——新增时清空表单，编辑时回填用户数据（用户名不可改）
  function jjnOpenModal(user) {
    editId = user ? user.id : 0;
    modalTitle.textContent = user ? '编辑用户' : '新增用户';
    formErr.textContent = '';
    document.getElementById('jjnUserName').value = user?.username || '';
    document.getElementById('jjnUserName').disabled = !!user; // 用户名不可改
    document.getElementById('jjnUserNickname').value = user?.nickname || '';
    document.getElementById('jjnUserPwd').value = '';
    document.getElementById('jjnUserPhone').value = user?.phone || '';
    document.getElementById('jjnUserRole').value = user?.role || 'user';
    modalMask.classList.add('jjn_show');
  }
  document.getElementById('jjnAddBtn').addEventListener('click', () => jjnOpenModal(null));
  document.getElementById('jjnModalCancel').addEventListener('click', () => modalMask.classList.remove('jjn_show'));
  modalMask.addEventListener('click', e => { if (e.target === modalMask) modalMask.classList.remove('jjn_show'); });

  // 主要功能：提交用户表单——新增校验用户名密码，编辑支持重置密码
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const username = document.getElementById('jjnUserName').value.trim();
    const nickname = document.getElementById('jjnUserNickname').value.trim();
    const password = document.getElementById('jjnUserPwd').value;
    const phone = document.getElementById('jjnUserPhone').value.trim();
    const role = document.getElementById('jjnUserRole').value;

    let res;
    if (editId) {
      res = await jjnApi.put(`/api/admin/users/${editId}`, { nickname, phone, role, password: password || undefined });
    } else {
      if (!/^\w{3,12}$/.test(username)) return (formErr.textContent = '用户名需为3-12位字母数字下划线');
      if (!password) return (formErr.textContent = '新增用户必须填写密码');
      res = await jjnApi.post('/api/admin/users', { username, nickname, phone, role, password });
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
      const res = await jjnApi.get(`/api/admin/users?page=1&size=50`);
      const user = res.data?.list.find(u => u.id === id);
      if (user) jjnOpenModal(user);
    }
    if (delBtn && jjnConfirmDel(delBtn.dataset.jjnName)) {
      const res = await jjnApi.del(`/api/admin/users/${delBtn.dataset.jjnDel}`);
      if (res.code === 0) jjnLoad();
      else alert(res.message);
    }
  });

  jjnLoad();
});
