/**
 * 姓名：冀佳宁  学号：24002120625  时间：2026-12
 * 使用大模型：GLM（Trae 内置）
 * 首页脚本：分类宫格、轮播图、美食榜、canvas 粒子动画、tab 选项卡、最新评价
 */
'use strict';

// 主要功能：页面加载完成后初始化首页各模块（分类宫格、轮播、榜单、tab、评价、搜索跳转）
document.addEventListener('DOMContentLoaded', async () => {
  // ---------- 1. 分类宫格：6 个数据库分类 + 4 个固定快捷入口，共 10 格（2 行 5 列） ----------
  const catList = document.getElementById('jjnCategoryList');
  const catRes = await jjnApi.get('/api/categories');
  if (catRes.code === 0 && catList) {
    // 分类图标主题色（大众点评式多彩圆图标）
    const catColors = ['#FF6B35', '#3A86FF', '#E63946', '#2A9D8F', '#9D4EDD', '#F48C06'];
    // 数据库分类（前 6 格）
    const items = catRes.data.map((c, i) => ({
      href: `list.html?categoryId=${c.id}`,
      color: catColors[i % catColors.length],
      icon: 'jjn-food',
      name: c.name
    }));
    // 固定快捷入口（后 4 格）
    items.push(
      { href: '#jjnHomeTabs', color: '#ff4d2e', icon: 'jjn-fire', name: '热销榜' },
      { href: 'search.html', color: '#ffd100', icon: 'jjn-search', name: '搜索' },
      { href: 'ai.html', color: '#9D4EDD', icon: 'jjn-ai', name: 'AI推荐' },
      { href: 'favorite.html', color: '#ff7312', icon: 'jjn-star', name: '收藏' }
    );
    catList.innerHTML = items.map(it => `
      <a href="${it.href}" class="jjn_category_item">
        <span class="jjn_cat_icon" style="background:${it.color}">
          <svg class="jjn_icon"><use href="fonts/jjn_icons.svg#${it.icon}"></use></svg>
        </span>
        <span>${jjnEsc(it.name)}</span>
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

  // ---------- 4. 大连美食榜：按评分取前 5，横滑卡片 + 名次角标 ----------
  const rankScroll = document.getElementById('jjnRankScroll');
  if (rankScroll) {
    const rankRes = await jjnApi.get('/api/shops/list?sort=rating&size=5');
    if (rankRes.code === 0) {
      rankScroll.innerHTML = rankRes.data.list.map((s, i) => {
        // 前 3 名红/橙/黄角标，其余灰色半透明
        const badgeCls = i === 0 ? 'jjn_b1' : i === 1 ? 'jjn_b2' : i === 2 ? 'jjn_b3' : 'jjn_bn';
        return `
        <a href="detail.html?id=${s.id}" class="jjn_rank_card">
          <i class="jjn_rank_badge ${badgeCls}">${i + 1}</i>
          <img src="${jjnEsc(s.cover)}" alt="${jjnEsc(s.name)}">
          <span class="jjn_rank_name">${jjnEsc(s.name)}</span>
          <span class="jjn_rank_score">★ ${Number(s.rating).toFixed(1)}</span>
          <span class="jjn_rank_meta">人均 <em>￥${s.avg_price}</em> · ${jjnEsc(s.area || '')}</span>
        </a>`;
      }).join('');
    }
  }

  // ---------- 5. tab 选项卡（JS 效果 2：热销 / 好评 / 新店切换） ----------
  const tabs = document.getElementById('jjnHomeTabs');
  const shopList = document.getElementById('jjnHomeShopList');
  if (tabs && shopList) {
    const jjnLoadTab = async sort => {
      const res = await jjnApi.get(`/api/shops/list?sort=${sort}&size=6`);
      // 双列卡片流（大众点评首页样式）
      if (res.code === 0) shopList.innerHTML = res.data.list.map(s => jjnShopCard(s, true)).join('');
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

  // ---------- 6. 最新评价 ----------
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

  // ---------- 7. 首页搜索框跳转搜索页 ----------
  const searchBox = document.getElementById('jjnSearchBox');
  if (searchBox) searchBox.addEventListener('click', () => { location.href = 'search.html'; });
});

// 主要功能：canvas 粒子动画，绘制页头上漂浮的"香气"粒子（requestAnimationFrame 逐帧渲染）
function jjnInitCanvas() {
  const canvas = document.getElementById('jjnCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H, particles = [];

  // 主要功能：按页头实际尺寸重设 canvas 分辨率
  function jjnResize() {
    W = canvas.width = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }
  // 主要功能：随机生成 26 个粒子（位置、半径、上升速度、透明度）
  function jjnCreate() {
    particles = Array.from({ length: 26 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: 1.5 + Math.random() * 3,
      vy: 0.3 + Math.random() * 0.6,
      alpha: 0.15 + Math.random() * 0.3
    }));
  }
  // 主要功能：逐帧绘制粒子并更新位置，粒子飘出顶部后循环到底部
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
