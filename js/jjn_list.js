/**
 * 姓名：冀佳宁  学号：24002120625  时间：2026-12
 * 使用大模型：GLM（Trae 内置）
 * 列表页脚本：分类筛选 tab、排序、分页（数据驱动渲染）
 */
'use strict';

// 主要功能：初始化列表页状态（分类/排序/分页）并绑定交互后重新加载列表
document.addEventListener('DOMContentLoaded', async () => {
  const filterTabs = document.getElementById('jjnFilterTabs');
  const sortBar = document.getElementById('jjnSortBar');
  const listEl = document.getElementById('jjnShopList');
  const pageInfo = document.getElementById('jjnPageInfo');
  const prevBtn = document.getElementById('jjnPrevPage');
  const nextBtn = document.getElementById('jjnNextPage');

  // 状态对象：当前分类 / 排序 / 页码
  const jjnState = {
    categoryId: +(jjnQuery('categoryId') || 0),
    sort: 'default',
    page: 1,
    size: 6,
    total: 0
  };

  // ---------- 分类筛选 tab ----------
  const catRes = await jjnApi.get('/api/categories');
  if (catRes.code === 0 && filterTabs) {
    filterTabs.insertAdjacentHTML('beforeend',
      catRes.data.map(c => `<span class="jjn_tab" data-jjn-cat="${c.id}">${jjnEsc(c.name)}</span>`).join(''));
    // URL 带 categoryId 时高亮对应 tab
    if (jjnState.categoryId) {
      filterTabs.querySelectorAll('.jjn_tab').forEach(t =>
        t.classList.toggle('jjn_active', +t.dataset.jjnCat === jjnState.categoryId));
    }
    filterTabs.addEventListener('click', e => {
      const tab = e.target.closest('.jjn_tab');
      if (!tab) return;
      filterTabs.querySelector('.jjn_active')?.classList.remove('jjn_active');
      tab.classList.add('jjn_active');
      jjnState.categoryId = +tab.dataset.jjnCat;
      jjnState.page = 1;
      jjnLoad();
    });
  }

  // ---------- 排序切换 ----------
  if (sortBar) {
    sortBar.addEventListener('click', e => {
      const item = e.target.closest('.jjn_sort_item');
      if (!item) return;
      sortBar.querySelector('.jjn_active')?.classList.remove('jjn_active');
      item.classList.add('jjn_active');
      jjnState.sort = item.dataset.jjnSort;
      jjnState.page = 1;
      jjnLoad();
    });
  }

  // ---------- 分页 ----------
  prevBtn.addEventListener('click', () => { if (jjnState.page > 1) { jjnState.page--; jjnLoad(); } });
  nextBtn.addEventListener('click', () => {
    const maxPage = Math.ceil(jjnState.total / jjnState.size);
    if (jjnState.page < maxPage) { jjnState.page++; jjnLoad(); }
  });

  // ---------- 加载列表数据 ----------
  // 主要功能：按当前状态（分类/排序/页码）请求接口并渲染店铺列表与分页
  async function jjnLoad() {
    const { categoryId, sort, page, size } = jjnState;
    const res = await jjnApi.get(`/api/shops/list?categoryId=${categoryId}&sort=${sort}&page=${page}&size=${size}`);
    if (res.code !== 0) return;
    jjnState.total = res.data.total;
    const list = res.data.list;
    listEl.innerHTML = list.length
      ? list.map(s => jjnShopCard(s, true)).join('')
      : '<li class="jjn_empty"><p>该分类暂无店铺</p></li>';
    const maxPage = Math.max(1, Math.ceil(jjnState.total / size));
    pageInfo.textContent = `${jjnState.page} / ${maxPage}`;
    prevBtn.disabled = jjnState.page <= 1;
    nextBtn.disabled = jjnState.page >= maxPage;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  jjnLoad();
});
