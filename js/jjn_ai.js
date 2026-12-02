/**
 * 姓名：冀佳宁  学号：24002120625  时间：2026-12
 * 使用大模型：GLM（Trae 内置）
 * AI 美食推荐页脚本（LLM 调用）
 * 调用目的：根据用户口味/预算偏好，从站内店铺数据中智能筛选并生成推荐语
 * 实现方式：前端将站内店铺数据（名称/分类/评分/人均/标签）作为上下文，
 *          调用大模型接口生成自然语言推荐（密钥由使用者配置，支持无密钥降级为本地规则推荐）
 * 效果：对话式推荐，每条推荐附带真实店铺卡片，点击可跳转详情页
 */
'use strict';

// 主要功能：初始化 AI 对话页，绑定发送事件并处理 LLM/本地规则推荐主流程
document.addEventListener('DOMContentLoaded', () => {
  const chatEl = document.getElementById('jjnAiChat');
  const inputEl = document.getElementById('jjnAiInput');
  const sendBtn = document.getElementById('jjnAiSend');
  const tipEl = document.getElementById('jjnAiTip');

  // 密钥配置（演示用，正式部署应放入后端环境变量，不暴露在前端）
  const JJN_LLM_CONFIG = {
    url: 'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions',
    key: localStorage.getItem('jjn_llm_key') || '', // 使用者可通过控制台执行 localStorage.setItem('jjn_llm_key','sk-xxx') 配置
    model: 'qwen-turbo'
  };
  if (!JJN_LLM_CONFIG.key) tipEl.textContent = '提示：未配置大模型密钥，当前使用本地智能规则推荐（配置后可体验 LLM 生成）';

  // ---------- 消息渲染 ----------
  // 主要功能：向聊天区追加一条消息气泡并滚动到底部
  function jjnAddMsg(text, role = 'user') {
    const div = document.createElement('div');
    div.className = `jjn_ai_msg jjn_ai_msg_${role}`;
    div.textContent = text;
    chatEl.appendChild(div);
    chatEl.scrollTop = chatEl.scrollHeight;
    return div;
  }
  // 主要功能：在消息气泡内追加可点击跳转详情页的店铺卡片
  function jjnAddShops(msgEl, shops) {
    shops.forEach(s => {
      const a = document.createElement('a');
      a.className = 'jjn_ai_shop';
      a.href = `detail.html?id=${s.id}`;
      a.innerHTML = `
        <img src="${jjnEsc(s.cover)}" alt="${jjnEsc(s.name)}">
        <div>
          <div class="jjn_ai_shop_name">${jjnEsc(s.name)}</div>
          <div class="jjn_ai_shop_meta">★${s.rating.toFixed(1)} · 人均¥${s.avg_price} · ${jjnEsc(s.category_name)}</div>
        </div>`;
      msgEl.appendChild(a);
    });
    chatEl.scrollTop = chatEl.scrollHeight;
  }
  // 主要功能：显示"正在挑选"加载中气泡
  function jjnLoading() {
    const div = jjnAddMsg('觅食 AI 正在为你挑选…', 'bot');
    div.classList.add('jjn_loading');
    return div;
  }

  // ---------- 本地规则推荐（降级方案，也用于抽取候选店铺） ----------
  // 主要功能：本地规则推荐——按口味关键词映射分类 + 预算过滤 + 综合评分排序取前 3
  function jjnLocalPick(msg, allShops) {
    const kw = msg.toLowerCase();
    // 关键词 -> 分类映射
    const kwMap = {
      '辣': ['火锅', '烧烤', '小吃快餐'], '麻': ['火锅'], '日料': ['日料'], '寿司': ['日料'],
      '甜': ['甜品饮品'], '奶茶': ['甜品饮品'], '咖啡': ['甜品饮品'], '西餐': ['西餐'],
      '牛排': ['西餐'], '便宜': [], '实惠': [], '烤': ['烧烤', '火锅'],
      '面': ['小吃快餐'], '早餐': ['小吃快餐'], '海鲜': ['烧烤']
    };
    let pool = allShops;
    for (const [k, cats] of Object.entries(kwMap)) {
      if (kw.includes(k) && cats.length) {
        pool = allShops.filter(s => cats.includes(s.category_name));
        break;
      }
    }
    // 预算过滤：识别 "xx元" 或 "xx以内"
    const priceMatch = kw.match(/(\d+)\s*元?以内|人均\s*(\d+)/);
    if (priceMatch) {
      const budget = +(priceMatch[1] || priceMatch[2]);
      const cheap = pool.filter(s => s.avg_price <= budget);
      if (cheap.length) pool = cheap;
    }
    // 按 评分*2 + 月销/1000 综合排序取前 3
    return pool.slice().sort((a, b) => b.rating * 2 + b.sales / 1000 - (a.rating * 2 + a.sales / 1000)).slice(0, 3);
  }

  // ---------- 主流程 ----------
  // 主要功能：提问主流程——拉取店铺候选，优先 LLM 生成推荐语，失败降级本地规则
  async function jjnAsk() {
    const msg = inputEl.value.trim();
    if (!msg) return;
    inputEl.value = '';
    jjnAddMsg(msg, 'user');
    const loading = jjnLoading();

    // 获取全部店铺作为候选数据（真实站内数据）
    const res = await jjnApi.get('/api/shops/list?size=20');
    const allShops = res.code === 0 ? res.data.list : [];
    const picked = jjnLocalPick(msg, allShops);

    if (JJN_LLM_CONFIG.key && allShops.length) {
      // LLM 调用：将候选店铺数据放入上下文，让大模型生成推荐语
      try {
        const shopText = picked.length ? picked : allShops.slice(0, 8);
        const prompt = `你是美食推荐助手"觅食AI"。用户需求：${msg}。\n站内店铺数据（JSON）：${JSON.stringify(shopText.map(s => ({ id: s.id, 名称: s.name, 分类: s.category_name, 评分: s.rating, 人均: s.avg_price, 标签: s.tags, 商区: s.area })))}\n请从上述店铺中挑选最匹配的1-3家，用轻松的口吻写100字以内的推荐语，格式：推荐语第一行，然后每家店一行"店名：推荐理由"。不要编造数据以外的店铺。`;
        const llmRes = await fetch(JJN_LLM_CONFIG.url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${JJN_LLM_CONFIG.key}` },
          body: JSON.stringify({
            model: JJN_LLM_CONFIG.model,
            messages: [{ role: 'user', content: prompt }]
          })
        });
        const llmJson = await llmRes.json();
        const text = llmJson.choices?.[0]?.message?.content;
        if (text) {
          loading.textContent = text;
          jjnAddShops(loading, picked.length ? picked : allShops.slice(0, 3));
          return;
        }
        throw new Error('empty');
      } catch (err) {
        // LLM 调用失败自动降级本地规则
      }
    }

    // 本地规则推荐
    await new Promise(r => setTimeout(r, 600)); // 模拟思考延迟
    if (!picked.length) {
      loading.textContent = '没找到完全匹配的店，不过这几家评分很高，试试看？';
      jjnAddShops(loading, allShops.slice().sort((a, b) => b.rating - a.rating).slice(0, 3));
    } else {
      loading.textContent = `根据你的偏好，为你精选了 ${picked.length} 家好店：\n` +
        picked.map(s => `${s.name}：评分${s.rating.toFixed(1)}，人均¥${s.avg_price}，${s.area}的${s.category_name}好去处`).join('\n');
      jjnAddShops(loading, picked);
    }
  }

  sendBtn.addEventListener('click', jjnAsk);
  inputEl.addEventListener('keydown', e => { if (e.key === 'Enter') jjnAsk(); });
});
