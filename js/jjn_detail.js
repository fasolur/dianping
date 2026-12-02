/**
 * 姓名：冀佳宁  学号：24002120625  时间：2026-12
 * 使用大模型：GLM（Trae 内置）
 * 详情页脚本：URL 传参取 id -> 调用详情接口渲染；图册轮播、评价、收藏
 */
'use strict';

// 主要功能：加载店铺详情、图册轮播、收藏切换、评价列表与发布、相关推荐
document.addEventListener('DOMContentLoaded', async () => {
  // ---------- 核心：URL 传参取 id（如 detail.html?id=3） ----------
  const shopId = +(jjnQuery('id') || 0);
  if (!shopId) {
    document.getElementById('jjnShopName').textContent = '参数错误';
    return;
  }

  // ---------- 加载详情 ----------
  const res = await jjnApi.get(`/api/shops/detail?id=${shopId}`);
  if (res.code !== 0) {
    document.getElementById('jjnShopName').textContent = res.message || '店铺不存在';
    return;
  }
  const shop = res.data;
  document.title = `觅食点评 - ${shop.name}`;

  // 图册轮播
  jjnCarousel(
    document.getElementById('jjnDetailGallery')?.querySelector('.jjn_banner_wrap') || document.getElementById('jjnDetailGallery'),
    document.getElementById('jjnDetailDots'),
    shop.pics.length ? shop.pics : [shop.cover]
  );

  // 基本信息
  document.getElementById('jjnShopName').textContent = shop.name;
  document.getElementById('jjnShopStars').textContent = jjnStars(shop.rating);
  document.getElementById('jjnShopScore').textContent = shop.rating.toFixed(1);
  document.getElementById('jjnShopPrice').innerHTML = `人均 <em>¥${shop.avg_price}</em>`;
  document.getElementById('jjnShopTags').innerHTML =
    (shop.tags || []).map(t => `<span class="jjn_tag">${jjnEsc(t)}</span>`).join('');
  document.getElementById('jjnShopInfo').innerHTML = `
    <li><svg class="jjn_icon"><use href="fonts/jjn_icons.svg#jjn-list"></use></svg>${jjnEsc(shop.category_name)} · 月销 ${shop.sales} · ${shop.fav_count} 人收藏</li>
    <li><svg class="jjn_icon"><use href="fonts/jjn_icons.svg#jjn-loc"></use></svg>${jjnEsc(shop.area)} ${jjnEsc(shop.address)}</li>
    <li><svg class="jjn_icon"><use href="fonts/jjn_icons.svg#jjn-phone"></use></svg>${jjnEsc(shop.phone)}</li>
    <li><svg class="jjn_icon"><use href="fonts/jjn_icons.svg#jjn-clock"></use></svg>${jjnEsc(shop.hours)}</li>`;
  document.getElementById('jjnShopIntro').textContent = shop.intro;

  // ---------- 收藏状态 ----------
  const favBtn = document.getElementById('jjnFavBtn');
  let favorited = false;
  if (jjnAuth.isLogin) {
    const favRes = await jjnApi.get('/api/user/favorites');
    if (favRes.code === 0) {
      favorited = favRes.data.some(s => s.id === shopId);
      jjnRenderFav();
    }
  }
  // 主要功能：按收藏状态切换悬浮按钮样式与文字
  function jjnRenderFav() {
    favBtn.classList.toggle('jjn_faved', favorited);
    favBtn.querySelector('span').textContent = favorited ? '已收藏' : '收藏';
  }
  favBtn.addEventListener('click', async () => {
    if (!jjnAuth.isLogin) return (location.href = 'login.html');
    const r = await jjnApi.post('/api/user/favorite', { shopId });
    if (r.code === 0) {
      favorited = r.data.favorited;
      jjnRenderFav();
      favBtn.classList.remove('jjn_pop');
      void favBtn.offsetWidth; // 重新触发动画
      favBtn.classList.add('jjn_pop');
    } else {
      alert(r.message);
    }
  });

  // ---------- 评价列表 ----------
  const cmtList = document.getElementById('jjnDetailComments');
  // 主要功能：加载当前店铺评价列表并渲染（含空态提示）
  async function jjnLoadComments() {
    const c = await jjnApi.get(`/api/comments?shopId=${shopId}&size=20`);
    if (c.code === 0) {
      document.getElementById('jjnCommentCount').textContent = `（${c.data.total}）`;
      cmtList.innerHTML = c.data.list.length
        ? c.data.list.map(jjnCommentItem).join('')
        : '<li style="color:#999;padding:8px 0">还没有评价，来抢沙发吧</li>';
    }
  }
  await jjnLoadComments();

  // ---------- 发布评价（星级选择 + 提交，需登录） ----------
  let myRating = 5;
  const rateBox = document.getElementById('jjnMyRate');
  rateBox.innerHTML = Array.from({ length: 5 }, (_, i) => `<span class="${i < 5 ? 'jjn_lit' : ''}" data-jjn-star="${i + 1}">★</span>`).join('');
  rateBox.addEventListener('click', e => {
    const star = e.target.closest('span');
    if (!star) return;
    myRating = +star.dataset.jjnStar;
    rateBox.querySelectorAll('span').forEach((s, i) => s.classList.toggle('jjn_lit', i < myRating));
  });
  document.getElementById('jjnCommentSubmit').addEventListener('click', async () => {
    if (!jjnAuth.isLogin) return (location.href = 'login.html');
    const text = document.getElementById('jjnCommentText').value.trim();
    if (!text) return alert('请填写评价内容');
    const r = await jjnApi.post('/api/comments', { shopId, rating: myRating, content: text });
    if (r.code === 0) {
      document.getElementById('jjnCommentText').value = '';
      await jjnLoadComments();
    } else {
      alert(r.message);
    }
  });

  // ---------- 相关推荐（同分类其他店铺） ----------
  const rel = await jjnApi.get(`/api/shops/list?categoryId=${shop.category_id}&size=6`);
  if (rel.code === 0) {
    const others = rel.data.list.filter(s => s.id !== shopId).slice(0, 4);
    document.getElementById('jjnRelatedShops').innerHTML =
      others.map(s => jjnShopCard(s, true)).join('') || '<li style="color:#999">暂无推荐</li>';
  }
});
