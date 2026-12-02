/**
 * 姓名：冀佳宁  学号：24002120625  时间：2026-12
 * 使用大模型：GLM（Trae 内置）
 * 公共脚本：接口请求封装、登录态管理、底部导航高亮、滚动监听（吸顶+返回顶部）
 */
'use strict';

// ---------- 统一接口请求封装（fetch + 统一响应格式处理） ----------
const jjnApi = {
  BASE: 'http://localhost:3000',
  // 主要功能：携带 token 的统一请求入口，自动处理 401 清除本地登录态
  async request(path, options = {}) {
    const token = localStorage.getItem('jjn_token');
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch(this.BASE + path, { ...options, headers });
    const json = await res.json();
    // 统一拦截 401：清除本地登录态
    if (json.code === 401) {
      localStorage.removeItem('jjn_token');
      localStorage.removeItem('jjn_user');
    }
    return json;
  },
  // 主要功能：发送 GET 请求
  get(path) { return this.request(path); },
  // 主要功能：发送 POST 请求（JSON 序列化请求体）
  post(path, body) { return this.request(path, { method: 'POST', body: JSON.stringify(body || {}) }); },
  // 主要功能：发送 PUT 请求（JSON 序列化请求体）
  put(path, body) { return this.request(path, { method: 'PUT', body: JSON.stringify(body || {}) }); },
  // 主要功能：发送 DELETE 请求
  del(path) { return this.request(path, { method: 'DELETE' }); }
};

// ---------- 登录态管理 ----------
const jjnAuth = {
  get user() {
    try { return JSON.parse(localStorage.getItem('jjn_user')); } catch (e) { return null; }
  },
  get token() { return localStorage.getItem('jjn_token'); },
  get isLogin() { return !!(this.token && this.user); },
  get isAdmin() { return this.isLogin && this.user.role === 'admin'; },
  save(data) {
    localStorage.setItem('jjn_token', data.token);
    localStorage.setItem('jjn_user', JSON.stringify(data.user));
  },
  logout() {
    localStorage.removeItem('jjn_token');
    localStorage.removeItem('jjn_user');
  }
};

// ---------- 工具函数 ----------
// 主要功能：HTML 转义，防止 XSS
function jjnEsc(str) {
  return String(str ?? '').replace(/[&<>"']/g, m =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}
// 主要功能：根据评分渲染 5 星字符串（实心+空心）
function jjnStars(rating) {
  const full = Math.round(rating);
  return '★'.repeat(full) + '☆'.repeat(5 - full);
}
// 主要功能：截取时间字符串到分钟（去掉秒）
function jjnDate(str) { return (str || '').slice(0, 16); }
// 主要功能：获取 URL 查询参数（详情页 URL 传参核心）
function jjnQuery(name) {
  return new URLSearchParams(location.search).get(name);
}

// 主要功能：底部导航高亮，并按登录态设置页头用户入口链接
function jjnInitTabbar() {
  document.querySelectorAll('.jjn_tabbar_item').forEach(a => {
    const href = a.getAttribute('href');
    const page = location.pathname.split('/').pop() || 'index.html';
    if (href === page) a.classList.add('jjn_on');
  });
  // 页头用户图标：已登录跳个人中心，未登录跳登录页
  const userLink = document.getElementById('jjnHeaderUser');
  if (userLink) userLink.setAttribute('href', jjnAuth.isLogin ? 'profile.html' : 'login.html');
}

// 主要功能：滚动监听，页头吸顶加阴影 + 控制返回顶部按钮显隐
function jjnInitScroll() {
  const header = document.querySelector('.jjn_header');
  const backTop = document.getElementById('jjnBackTop');
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (header) header.classList.toggle('jjn_stuck', y > 10);
    if (backTop) backTop.classList.toggle('jjn_show', y > 300);
  }, { passive: true });
  if (backTop) {
    backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }
}

// 主要功能：轮播图组件（自动播放 + 指示点 + 触摸手势）
function jjnCarousel(wrapEl, dotsEl, imgs) {
  if (!wrapEl || !imgs.length) return { stop() {} };
  let idx = 0, timer = null;
  wrapEl.innerHTML = imgs.map(src => `<img src="${jjnEsc(src)}" alt="轮播图">`).join('');
  if (dotsEl) {
    dotsEl.innerHTML = imgs.map((_, i) => `<span class="${i === 0 ? 'jjn_on' : ''}"></span>`).join('');
    dotsEl.querySelectorAll('span').forEach((dot, i) => {
      dot.addEventListener('click', () => { jjnGo(i); jjnRestart(); });
    });
  }
  // 主要功能：切换到指定索引的轮播图并同步指示点状态
  function jjnGo(i) {
    idx = (i + imgs.length) % imgs.length;
    wrapEl.style.transform = `translateX(-${idx * 100}%)`;
    if (dotsEl) dotsEl.querySelectorAll('span').forEach((d, k) => d.classList.toggle('jjn_on', k === idx));
  }
  // 主要功能：重置 3 秒自动播放定时器
  function jjnRestart() {
    clearInterval(timer);
    timer = setInterval(() => jjnGo(idx + 1), 3000);
  }
  // 触摸手势
  let startX = 0;
  wrapEl.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
  wrapEl.addEventListener('touchend', e => {
    const delta = e.changedTouches[0].clientX - startX;
    if (Math.abs(delta) > 40) { jjnGo(idx + (delta < 0 ? 1 : -1)); jjnRestart(); }
  }, { passive: true });
  jjnRestart();
  return { stop: () => clearInterval(timer) };
}

// 主要功能：生成大众点评式店铺卡片 HTML（mini 模式用于双列宫格）
function jjnShopCard(s, mini = false) {
  return `
  <li class="jjn_shop_item" style="animation-delay:${Math.random() * 0.2}s">
    <a href="detail.html?id=${s.id}">
      <img class="jjn_shop_img" src="${jjnEsc(s.cover)}" alt="${jjnEsc(s.name)}" loading="lazy">
      <div class="jjn_shop_info_box">
        <h3 class="jjn_shop_info_name">${jjnEsc(s.name)}</h3>
        <div class="jjn_shop_meta">
          <span class="jjn_stars">${jjnStars(s.rating)}</span>
          <span class="jjn_score">${s.rating.toFixed(1)}</span>
          <span class="jjn_price">人均 <em>¥${s.avg_price}</em></span>
        </div>
        <div class="jjn_shop_tags">${(s.tags || []).slice(0, 3).map(t => `<span class="jjn_tag">${jjnEsc(t)}</span>`).join('')}</div>
        <div class="jjn_shop_extra">
          <span>${jjnEsc(s.category_name || '')} · ${jjnEsc(s.area || '')}</span>
          <span>月销 ${s.sales}</span>
        </div>
      </div>
    </a>
  </li>`;
}

// 主要功能：生成单条评论 HTML（头像首字母 + 星级 + 内容 + 时间）
function jjnCommentItem(c) {
  return `
  <li class="jjn_comment_item">
    <div class="jjn_comment_avatar">${jjnEsc((c.username || '客')[0])}</div>
    <div class="jjn_comment_body">
      <div class="jjn_comment_user">${jjnEsc(c.username)} <span class="jjn_stars">${jjnStars(c.rating)}</span></div>
      <p class="jjn_comment_text">${jjnEsc(c.content)}</p>
      <span class="jjn_comment_time">${jjnDate(c.created_at)}</span>
    </div>
  </li>`;
}

// 主要功能：页面加载后初始化底部导航高亮与滚动监听
document.addEventListener('DOMContentLoaded', () => {
  jjnInitTabbar();
  jjnInitScroll();
});
