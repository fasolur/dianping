/**
 * 姓名：冀佳宁  学号：24002120625  时间：2026-12
 * 使用大模型：GLM（Trae 内置）
 * 仪表盘脚本：统计卡片 + ECharts 图表（数据全部来自 /api/admin/stat/overview 接口）
 */
'use strict';

// 主要功能：加载统计接口数据，渲染统计卡片和 4 张 ECharts 图表
document.addEventListener('DOMContentLoaded', async () => {
  const res = await jjnApi.get('/api/admin/stat/overview');
  if (res.code !== 0) return;
  const d = res.data;

  // ---------- 统计卡片 ----------
  const cards = [
    { label: '店铺总数', num: d.shopCount, color: '#ffc300', icon: 'jjn-food' },
    { label: '注册用户', num: d.userCount, color: '#409eff', icon: 'jjn-user' },
    { label: '评价总数', num: d.commentCount, color: '#07c160', icon: 'jjn-comment' },
    { label: '收藏总数', num: d.favCount, color: '#fa5151', icon: 'jjn-star' }
  ];
  document.getElementById('jjnStatCards').innerHTML = cards.map(c => `
    <div class="jjn_stat_card">
      <div class="jjn_stat_icon" style="background:${c.color}">
        <svg class="jjn_icon"><use href="../fonts/jjn_icons.svg#${c.icon}"></use></svg>
      </div>
      <div>
        <div class="jjn_stat_num">${c.num}</div>
        <div class="jjn_stat_label">${c.label}</div>
      </div>
    </div>`).join('');

  // ---------- 图表 1：各分类店铺数量（柱状图） ----------
  const chart1 = echarts.init(document.getElementById('jjnChartCategory'));
  chart1.setOption({
    tooltip: { trigger: 'axis' },
    grid: { left: 40, right: 20, top: 30, bottom: 30 },
    xAxis: { type: 'category', data: d.byCategory.map(i => i.name) },
    yAxis: { type: 'value', minInterval: 1 },
    series: [{
      type: 'bar', barWidth: 22,
      data: d.byCategory.map(i => i.value),
      itemStyle: { color: '#ffc300', borderRadius: [4, 4, 0, 0] }
    }]
  });

  // ---------- 图表 2：店铺评分分布（饼图） ----------
  const levelName = { 2: '2星及以下', 3: '3星', 4: '4星', 5: '5星' };
  const chart2 = echarts.init(document.getElementById('jjnChartRating'));
  chart2.setOption({
    tooltip: { trigger: 'item' },
    legend: { bottom: 0 },
    series: [{
      type: 'pie', radius: ['35%', '62%'],
      label: { formatter: '{b}: {c}家' },
      data: d.ratingDist.map(i => ({ name: levelName[i.level] || `${i.level}星`, value: i.value }))
    }]
  });

  // ---------- 图表 3：近 7 天新增评价（折线图） ----------
  const chart3 = echarts.init(document.getElementById('jjnChartComment'));
  chart3.setOption({
    tooltip: { trigger: 'axis' },
    grid: { left: 40, right: 20, top: 30, bottom: 30 },
    xAxis: { type: 'category', data: d.weekComments.map(i => i.date) },
    yAxis: { type: 'value', minInterval: 1 },
    series: [{
      type: 'line', smooth: true, symbol: 'circle', symbolSize: 8,
      data: d.weekComments.map(i => i.value),
      lineStyle: { color: '#07c160', width: 3 },
      itemStyle: { color: '#07c160' },
      areaStyle: { color: 'rgba(7,193,96,0.12)' }
    }]
  });

  // ---------- 图表 4：热门店铺 TOP5（横向条形图） ----------
  const chart4 = echarts.init(document.getElementById('jjnChartHot'));
  chart4.setOption({
    tooltip: { trigger: 'axis' },
    grid: { left: 120, right: 30, top: 20, bottom: 30 },
    xAxis: { type: 'value', minInterval: 1 },
    yAxis: {
      type: 'category',
      data: d.hotShops.map(i => i.name).reverse(),
      axisLabel: { width: 105, overflow: 'truncate' }
    },
    series: [{
      type: 'bar', barWidth: 14,
      data: d.hotShops.map(i => i.value).reverse(),
      itemStyle: { color: '#ff6633', borderRadius: [0, 7, 7, 0] }
    }]
  });

  // 窗口缩放自适应
  window.addEventListener('resize', () => [chart1, chart2, chart3, chart4].forEach(c => c.resize()));
});
