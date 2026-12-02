/**
 * 姓名：冀佳宁  学号：24002120625  时间：2026-12
 * 使用大模型：GLM（Trae 内置）
 * 后台公共脚本：鉴权拦截（未登录/非管理员跳转登录页）、退出登录
 */
'use strict';

// 主要功能：后台鉴权拦截——未登录或非管理员一律跳转登录页
if (!jjnAuth.isLogin) {
  location.href = '../login.html';
} else if (!jjnAuth.isAdmin) {
  alert('该账号没有管理员权限');
  location.href = '../index.html';
}

// 主要功能：初始化后台页——显示当前管理员、绑定退出登录
document.addEventListener('DOMContentLoaded', () => {
  // 显示当前管理员
  const nameEl = document.getElementById('jjnAdminName');
  if (nameEl && jjnAuth.user) {
    nameEl.textContent = jjnAuth.user.nickname || jjnAuth.user.username;
  }
  // 退出登录
  const logoutBtn = document.getElementById('jjnAdminLogout');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
      await jjnApi.post('/api/user/logout');
      jjnAuth.logout();
      location.href = '../login.html';
    });
  }
});

// 主要功能：删除前二次确认弹窗
function jjnConfirmDel(name) {
  return confirm(`确定删除「${name}」吗？此操作不可恢复。`);
}

// 主要功能：生成"第几页 / 共几页"分页信息文本
function jjnPageText(page, total, size) {
  return `${page} / ${Math.max(1, Math.ceil(total / size))}`;
}
