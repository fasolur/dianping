/**
 * 姓名：冀佳宁  学号：24002120625  时间：2026-12
 * 使用大模型：GLM（Trae 内置）
 * 个人中心脚本：登录态渲染、统计、退出登录
 */
'use strict';

// 主要功能：渲染个人信息、收藏/评价统计，管理员显示后台入口，绑定退出登录
document.addEventListener('DOMContentLoaded', async () => {
  const nicknameEl = document.getElementById('jjnNickname');
  const usernameEl = document.getElementById('jjnUsername');
  const btn = document.getElementById('jjnProfileBtn');
  const logoutBtn = document.getElementById('jjnLogoutBtn');
  const adminEntry = document.getElementById('jjnAdminEntry');

  if (!jjnAuth.isLogin) {
    // 未登录：点击按钮去登录
    btn.addEventListener('click', () => { location.href = 'login.html'; });
    return;
  }

  // 已登录：加载个人信息与统计
  const res = await jjnApi.get('/api/user/profile');
  if (res.code === 401) return; // token 失效，jjnApi 已清除本地状态
  if (res.code === 0) {
    const u = res.data;
    nicknameEl.textContent = u.nickname || u.username;
    usernameEl.textContent = `用户名：${u.username}${u.phone ? ' · ' + u.phone : ''}`;
    document.getElementById('jjnAvatar').textContent = (u.nickname || u.username)[0].toUpperCase();
    document.getElementById('jjnAvatar').innerHTML = `<span style="font-size:22px;font-weight:700">${jjnEsc((u.nickname || u.username)[0].toUpperCase())}</span>`;
    btn.textContent = '已登录';
    btn.style.opacity = '0.7';
    logoutBtn.style.display = 'flex';
    // 管理员显示后台入口
    if (u.role === 'admin') adminEntry.style.display = '';
  }

  const stats = await jjnApi.get('/api/user/stats');
  if (stats.code === 0) {
    document.getElementById('jjnFavCount').textContent = stats.data.favCount;
    document.getElementById('jjnCommentCount').textContent = stats.data.commentCount;
    document.getElementById('jjnDays').textContent = stats.data.days;
  }

  // 主要功能：退出登录——调用注销接口并清除本地登录态后刷新
  logoutBtn.addEventListener('click', async () => {
    if (!confirm('确定退出登录吗？')) return;
    await jjnApi.post('/api/user/logout');
    jjnAuth.logout();
    location.reload();
  });
});
