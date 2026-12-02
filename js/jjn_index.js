/**
 * 姓名：冀佳宁  学号：24002120625  时间：2026-12
 * 首页脚本：分类导航、轮播图、canvas 粒子动画、tab 选项卡、最新评价
 */
'use strict';

document.addEventListener('DOMContentLoaded', async () => {
  // ---------- 1. 分类导航渲染 ----------
  const catList = document.getElementById('jjnCategoryList');
  const catRes = await jjnApi.get('/api/categories');
  if (catRes.code === 0 && catList) {
    // 6 个分类对应 6 种主题色
    const catColors = ['#FF6B35', '#3A86FF', '#E63946', '#2A9D8F', '#9D4EDD', '#F48C06'];
    catList.innerHTML = catRes.data.map((c, i) => `
      <a href="list.html?categoryId=${c.id}" class="jjn_category_item">
        <span class="jjn_cat_icon" style="background:${catColors[i % catColors.length]}">
          <svg class="jjn_icon"><use href="fonts/jjn_icons.svg#jjn-food"></use></svg>
        </span>
        <span>${jjnEsc(c.name)}</span>
      </a>`).join('');
  }

  // ---------- 2. 轮播图（JS 效果 1：自动播放 + 指示点 + 触摸手势） ----------
  jjnCarousel(
    document.getElementById('jjnBannerWrap'),
    document.getElementById('jjnBannerDots'),
    ['images/jjn_banner1.svg', 'images/jjn_banner2.svg', 'images/jjn_banner3.svg']
  );

  // ---------- 3. canvas 粒子动画（动画 3：canvas + requestAnimationFrame） ----------
  jjnInitCanvas();

  // ---------- 4. tab 选项卡（JS 效果 2：热销 / 好评 / 新店切换） ----------
  const tabs = document.getElementById('jjnHomeTabs');
  const shopList = document.getElementById('jjnHomeShopList');
  if (tabs && shopList) {
    const jjnLoadTab = async sort => {
      const res = await jjnApi.get(`/api/shops/list?sort=${sort}&size=6`);
      if (res.code === 0) shopList.innerHTML = res.data.list.map(s => jjnShopCard(s)).join('');
    };
    jjnLoadTab('hot');
    tabs.querySelectorAll('.jjn_tab').forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.querySelector('.jjn_active')?.classList.remove('jjn_active');
        tab.classList.add('jjn_active');
        jjnLoadTab(tab.dataset.jjnTab);
      });
    });
  }

  // ---------- 5. 最新评价 ----------
  const cmtList = document.getElementById('jjnHomeComments');
  if (cmtList) {
    // 取热销第一家的评价作为展示数据
    const res = await jjnApi.get('/api/comments?shopId=1&size=3');
    if (res.code === 0 && res.data.list.length) {
      cmtList.innerHTML = res.data.list.map(jjnCommentItem).join('');
    } else {
      cmtList.innerHTML = '<li style="color:#999;text-align:center;padding:16px 0">暂无评价</li>';
    }
  }

  // ---------- 6. 首页搜索框跳转搜索页 ----------
  const searchBox = document.getElementById('jjnSearchBox');
  if (searchBox) searchBox.addEventListener('click', () => { location.href = 'search.html'; });
});

// canvas 粒子动画：页头上漂浮的"香气"粒子
function jjnInitCanvas() {
  const canvas = document.getElementById('jjnCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H, particles = [];

  function jjnResize() {
    W = canvas.width = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }
  function jjnCreate() {
    particles = Array.from({ length: 26 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: 1.5 + Math.random() * 3,
      vy: 0.3 + Math.random() * 0.6,
      alpha: 0.15 + Math.random() * 0.3
    }));
  }
  function jjnDraw() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#fff';
    for (const p of particles) {
      p.y -= p.vy;
      p.x += Math.sin(p.y / 30) * 0.4;
      if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; }
      ctx.globalAlpha = p.alpha;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(jjnDraw);
  }
  window.addEventListener('resize', () => { jjnResize(); jjnCreate(); });
  jjnResize();
  jjnCreate();
  jjnDraw();
}
