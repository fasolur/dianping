/**
 * 姓名：冀佳宁  学号：24002120625  时间：2026-12
 * 使用大模型：GLM（Trae 内置）
 * 搜索页脚本：搜索接口调用 + localStorage 搜索历史（本地存储效果）
 */
'use strict';

// 主要功能：初始化搜索页——搜索历史渲染、执行搜索、URL 带参自动搜索
document.addEventListener('DOMContentLoaded', () => {
  const input = document.getElementById('jjnSearchInput');
  const goBtn = document.getElementById('jjnSearchGo');
  const listEl = document.getElementById('jjnSearchList');
  const emptyEl = document.getElementById('jjnSearchEmpty');
  const resultTitle = document.getElementById('jjnResultTitle');

  // ---------- 搜索历史（localStorage） ----------
  const JJN_HISTORY_KEY = 'jjn_search_history';
  // 主要功能：从 localStorage 读取搜索历史（最多 8 条）
  const jjnGetHistory = () => {
    try { return JSON.parse(localStorage.getItem(JJN_HISTORY_KEY)) || []; } catch (e) { return []; }
  };
  // 主要功能：保存搜索关键词到 localStorage（去重置顶，最多 8 条）
  const jjnSaveHistory = kw => {
    let arr = jjnGetHistory().filter(k => k !== kw);
    arr.unshift(kw);
    arr = arr.slice(0, 8); // 最多保留 8 条
    localStorage.setItem(JJN_HISTORY_KEY, JSON.stringify(arr));
  };

  const historyTags = document.getElementById('jjnHistoryTags');
  // 主要功能：渲染搜索历史标签区，无历史时隐藏整个区块
  function jjnRenderHistory() {
    const arr = jjnGetHistory();
    document.getElementById('jjnHistorySection').style.display = arr.length ? '' : 'none';
    historyTags.innerHTML = arr.map(k => `<span class="jjn_history_tag">${jjnEsc(k)}</span>`).join('');
  }
  historyTags.addEventListener('click', e => {
    const tag = e.target.closest('.jjn_history_tag');
    if (!tag) return;
    input.value = tag.textContent;
    jjnDoSearch();
  });
  document.getElementById('jjnClearHistory').addEventListener('click', () => {
    localStorage.removeItem(JJN_HISTORY_KEY);
    jjnRenderHistory();
  });
  jjnRenderHistory();

  // ---------- 执行搜索（防抖：输入后回车或点按钮触发） ----------
  // 主要功能：执行搜索——保存历史、调用搜索接口、渲染结果或空态
  async function jjnDoSearch() {
    const kw = input.value.trim();
    if (!kw) return;
    jjnSaveHistory(kw);
    jjnRenderHistory();
    resultTitle.textContent = `“${kw}” 的搜索结果`;
    listEl.innerHTML = '<li style="color:#999;text-align:center;padding:20px 0">搜索中…</li>';
    const res = await jjnApi.get(`/api/shops/search?kw=${encodeURIComponent(kw)}&size=20`);
    if (res.code !== 0) return;
    const list = res.data.list;
    emptyEl.style.display = list.length ? 'none' : '';
    listEl.innerHTML = list.map(s => jjnShopCard(s)).join('');
    if (list.length) {
      resultTitle.textContent = `“${kw}” 的搜索结果（${res.data.total} 家）`;
      emptyEl.style.display = 'none';
    } else {
      emptyEl.style.display = '';
    }
  }

  goBtn.addEventListener('click', jjnDoSearch);
  input.addEventListener('keydown', e => { if (e.key === 'Enter') jjnDoSearch(); });

  // URL 带 kw 参数时自动搜索（如从首页搜索框进入）
  const kw = jjnQuery('kw');
  if (kw) { input.value = kw; jjnDoSearch(); }
});
