/**
 * 姓名：冀佳宁  学号：24002120625  时间：2026-12
 * 使用大模型：GLM（Trae 内置）
 * 店铺管理脚本：列表/搜索/分页/新增/编辑/删除（调用后台接口，需管理员 token）
 */
'use strict';

// 主要功能：初始化店铺管理——分类下拉、列表加载、搜索分页、新增编辑删除
document.addEventListener('DOMContentLoaded', () => {
  const tbody = document.getElementById('jjnTableBody');
  const pagerInfo = document.getElementById('jjnPageInfo');
  const state = { kw: '', page: 1, size: 8, total: 0 };
  let categories = [];
  let editId = 0; // 0=新增，其他=编辑

  const modalMask = document.getElementById('jjnModalMask');
  const modalTitle = document.getElementById('jjnModalTitle');
  const form = document.getElementById('jjnShopForm');
  const formErr = document.getElementById('jjnShopFormErr');

  // 主要功能：加载分类数据填充表单下拉框
  async function jjnLoadCategories() {
    const res = await jjnApi.get('/api/admin/categories');
    if (res.code === 0) {
      categories = res.data;
      document.getElementById('jjnShopCategory').innerHTML =
        categories.map(c => `<option value="${c.id}">${jjnEsc(c.name)}</option>`).join('');
    }
  }

  // 主要功能：按关键词和页码请求店铺列表并渲染表格与分页
  async function jjnLoad() {
    const res = await jjnApi.get(`/api/admin/shops?kw=${encodeURIComponent(state.kw)}&page=${state.page}&size=${state.size}`);
    if (res.code === 401 || res.code === 403) return (location.href = '../login.html');
    if (res.code !== 0) return;
    state.total = res.data.total;
    tbody.innerHTML = res.data.list.map(s => `
      <tr>
        <td>${s.id}</td>
        <td class="jjn_td_name">${jjnEsc(s.name)}</td>
        <td>${jjnEsc(s.category_name)}</td>
        <td>${s.rating.toFixed(1)}</td>
        <td>¥${s.avg_price}</td>
        <td>${s.sales}</td>
        <td class="jjn_td_content">${jjnEsc(s.area)} ${jjnEsc(s.address)}</td>
        <td>
          <div class="jjn_op_btns">
            <button class="jjn_op_btn jjn_op_edit" data-jjn-edit="${s.id}">编辑</button>
            <button class="jjn_op_btn jjn_op_del" data-jjn-del="${s.id}" data-jjn-name="${jjnEsc(s.name)}">删除</button>
          </div>
        </td>
      </tr>`).join('');
    pagerInfo.textContent = jjnPageText(state.page, state.total, state.size);
    document.getElementById('jjnPrevPage').disabled = state.page <= 1;
    document.getElementById('jjnNextPage').disabled = state.page >= Math.ceil(state.total / state.size);
  }

  // ---------- 搜索与分页 ----------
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

  // 主要功能：打开弹窗——新增时清空表单，编辑时回填店铺数据
  function jjnOpenModal(shop) {
    editId = shop ? shop.id : 0;
    modalTitle.textContent = shop ? '编辑店铺' : '新增店铺';
    formErr.textContent = '';
    document.getElementById('jjnShopName').value = shop?.name || '';
    document.getElementById('jjnShopCategory').value = shop?.category_id || categories[0]?.id;
    document.getElementById('jjnShopRating').value = shop?.rating ?? 4.5;
    document.getElementById('jjnShopPrice').value = shop?.avg_price ?? 50;
    document.getElementById('jjnShopArea').value = shop?.area || '';
    document.getElementById('jjnShopSales').value = shop?.sales ?? 0;
    document.getElementById('jjnShopAddress').value = shop?.address || '';
    document.getElementById('jjnShopPhone').value = shop?.phone || '';
    document.getElementById('jjnShopHours').value = shop?.hours || '';
    document.getElementById('jjnShopTags').value = (shop?.tags || []).join(',');
    document.getElementById('jjnShopIntro').value = shop?.intro || '';
    modalMask.classList.add('jjn_show');
  }
  // 主要功能：关闭新增/编辑弹窗
  function jjnCloseModal() { modalMask.classList.remove('jjn_show'); }
  document.getElementById('jjnAddBtn').addEventListener('click', () => jjnOpenModal(null));
  document.getElementById('jjnModalCancel').addEventListener('click', jjnCloseModal);
  modalMask.addEventListener('click', e => { if (e.target === modalMask) jjnCloseModal(); });

  // 主要功能：提交店铺表单——校验后按 editId 决定调用新增或编辑接口
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const name = document.getElementById('jjnShopName').value.trim();
    if (!name) return (formErr.textContent = '店铺名称不能为空');
    const body = {
      name,
      category_id: +document.getElementById('jjnShopCategory').value,
      rating: +document.getElementById('jjnShopRating').value || 4,
      avg_price: +document.getElementById('jjnShopPrice').value || 0,
      area: document.getElementById('jjnShopArea').value.trim(),
      sales: +document.getElementById('jjnShopSales').value || 0,
      address: document.getElementById('jjnShopAddress').value.trim(),
      phone: document.getElementById('jjnShopPhone').value.trim(),
      hours: document.getElementById('jjnShopHours').value.trim(),
      tags: document.getElementById('jjnShopTags').value.split(/[,，]/).map(t => t.trim()).filter(Boolean),
      intro: document.getElementById('jjnShopIntro').value.trim()
    };
    // 按分类自动配图（本地图片轮换）
    const coverMap = { 1: 1, 2: 3, 3: 5, 4: 7, 5: 9, 6: 11 };
    body.cover = `images/jjn_food${coverMap[body.category_id] || 1}.svg`;
    body.pics = [body.cover, `images/jjn_food${(coverMap[body.category_id] || 1) % 12 + 1}.svg`];

    const res = editId
      ? await jjnApi.put(`/api/admin/shops/${editId}`, body)
      : await jjnApi.post('/api/admin/shops', body);
    if (res.code === 0) {
      jjnCloseModal();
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
      const res = await jjnApi.get(`/api/admin/shops?page=1&size=50`);
      const shop = res.data?.list.find(s => s.id === id);
      if (shop) jjnOpenModal(shop);
    }
    if (delBtn && jjnConfirmDel(delBtn.dataset.jjnName)) {
      const res = await jjnApi.del(`/api/admin/shops/${delBtn.dataset.jjnDel}`);
      if (res.code === 0) jjnLoad();
      else alert(res.message);
    }
  });

  jjnLoadCategories().then(jjnLoad);
});
