/**
 * 姓名：冀佳宁  学号：24002120625  时间：2026-12
 * 使用大模型：GLM（Trae 内置）
 * 收藏页脚本：调用收藏列表接口渲染（需登录）
 */
'use strict';

// 主要功能：加载并渲染当前用户收藏列表，未登录时引导去登录页
document.addEventListener('DOMContentLoaded', async () => {
  const listEl = document.getElementById('jjnFavList');
  const emptyEl = document.getElementById('jjnFavEmpty');

  if (!jjnAuth.isLogin) {
    emptyEl.style.display = '';
    emptyEl.querySelector('p').textContent = '请先登录后查看收藏';
    emptyEl.querySelector('a').textContent = '去登录';
    emptyEl.querySelector('a').href = 'login.html';
    listEl.style.display = 'none';
    return;
  }

  const res = await jjnApi.get('/api/user/favorites');
  if (res.code === 0 && res.data.length) {
    listEl.classList.add('jjn_list_page');
    listEl.innerHTML = res.data.map(s => jjnShopCard(s, true)).join('');
  } else {
    emptyEl.style.display = '';
    listEl.style.display = 'none';
  }
});
