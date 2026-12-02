/**
 * 姓名：冀佳宁  学号：24002120625  时间：2026-12
 * 使用大模型：GLM（Trae 内置）
 * 注册页脚本：用户名/密码/手机号正则校验 + 注册接口
 */
'use strict';

// 主要功能：初始化注册表单——失焦校验、确认密码一致性、提交注册
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('jjnRegisterForm');
  const JJN_RULES = {
    username: { re: /^\w{3,12}$/, msg: '用户名需为3-12位字母、数字或下划线' },
    password: { re: /^(?=.*[a-zA-Z])(?=.*\d).{6,16}$/, msg: '密码需6-16位且同时包含字母和数字' },
    phone: { re: /^1[3-9]\d{9}$/, msg: '手机号格式不正确', optional: true }
  };

  // 主要功能：按正则规则校验单个输入框并回显错误提示
  function jjnValidate(id, ruleKey) {
    const input = document.getElementById(id);
    const errEl = document.getElementById(id + 'Err');
    const rule = JJN_RULES[ruleKey];
    const val = input.value.trim();
    const ok = rule.optional ? (!val || rule.re.test(val)) : rule.re.test(val);
    errEl.textContent = ok ? '' : rule.msg;
    input.style.borderColor = ok || !val ? '' : '#ff4d2e';
    return ok;
  }

  ['jjnRegName', 'jjnRegPwd', 'jjnRegPhone'].forEach(id => {
    document.getElementById(id).addEventListener('blur', () => {
      const key = id.replace('jjnReg', '').toLowerCase();
      jjnValidate(id, key === 'name' ? 'username' : key);
    });
  });

  // 主要功能：提交注册——全部校验通过后调用注册接口，成功跳转登录页
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const ok1 = jjnValidate('jjnRegName', 'username');
    const ok2 = jjnValidate('jjnRegPwd', 'password');
    const ok3 = jjnValidate('jjnRegPhone', 'phone');
    // 确认密码一致性
    const pwd2 = document.getElementById('jjnRegPwd2');
    const ok4 = pwd2.value === document.getElementById('jjnRegPwd').value;
    document.getElementById('jjnRegPwd2Err').textContent = ok4 ? '' : '两次输入的密码不一致';

    if (!ok1 || !ok2 || !ok3 || !ok4) return;

    const btn = form.querySelector('button[type=submit]');
    btn.textContent = '注册中…';
    const res = await jjnApi.post('/api/user/register', {
      username: document.getElementById('jjnRegName').value.trim(),
      password: document.getElementById('jjnRegPwd').value,
      phone: document.getElementById('jjnRegPhone').value.trim()
    });
    btn.textContent = '注 册';
    if (res.code === 0) {
      alert('注册成功，请登录！');
      location.href = 'login.html';
    } else {
      document.getElementById('jjnRegNameErr').textContent = res.message;
    }
  });
});
