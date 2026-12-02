/**
 * 姓名：冀佳宁  学号：24002120625  时间：2026-12
 * 登录页脚本：正则表单校验 + 登录接口 + token 状态保持
 */
'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('jjnLoginForm');
  const nameInput = document.getElementById('jjnLoginName');
  const pwdInput = document.getElementById('jjnLoginPwd');

  // 正则校验规则
  const JJN_RULES = {
    username: { re: /^\w{3,12}$/, msg: '用户名需为3-12位字母、数字或下划线' },
    password: { re: /^.{6,16}$/, msg: '密码长度需为6-16位' }
  };

  function jjnValidate(input, rule, errEl) {
    const val = input.value.trim();
    const ok = rule.re.test(val);
    errEl.textContent = ok ? '' : rule.msg;
    input.style.borderColor = ok || !val ? '' : '#ff4d2e';
    return ok;
  }

  nameInput.addEventListener('blur', () => jjnValidate(nameInput, JJN_RULES.username, document.getElementById('jjnLoginNameErr')));
  pwdInput.addEventListener('blur', () => jjnValidate(pwdInput, JJN_RULES.password, document.getElementById('jjnLoginPwdErr')));

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const okName = jjnValidate(nameInput, JJN_RULES.username, document.getElementById('jjnLoginNameErr'));
    const okPwd = jjnValidate(pwdInput, JJN_RULES.password, document.getElementById('jjnLoginPwdErr'));
    if (!okName || !okPwd) return;

    const btn = form.querySelector('button[type=submit]');
    btn.textContent = '登录中…';
    const res = await jjnApi.post('/api/user/login', {
      username: nameInput.value.trim(),
      password: pwdInput.value
    });
    btn.textContent = '登 录';
    if (res.code === 0) {
      // 登录态保持：token 与用户信息存入 localStorage
      jjnAuth.save(res.data);
      alert(`欢迎回来，${res.data.user.nickname || res.data.user.username}！`);
      location.href = 'index.html';
    } else {
      document.getElementById('jjnLoginPwdErr').textContent = res.message;
    }
  });
});
