/**
 * 姓名：冀佳宁  学号：24002120625  时间：2026-12
 * 后端服务入口：Express + node:sqlite
 * 统一响应格式：{ code, message, data }，code=0 成功，401 未登录
 * 启动：npm install && npm run initdb && npm start  （或 node jjn_server.js）
 */
const express = require('express');
const path = require('node:path');
const crypto = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');
const app = express();

const PORT = 3000;
const jjnSalt = 'jjn_dianping_2026';
const jjnHashPwd = pwd => crypto.createHash('sha256').update(pwd + jjnSalt).digest('hex');
const jjnToken = () => crypto.randomBytes(24).toString('hex');
const jjnNow = () => Date.now();

// ---------- 数据库 ----------
const db = new DatabaseSync(path.join(__dirname, 'jjn_dianping.db'));

// ---------- 中间件 ----------
app.use(express.json());
// 静态资源：项目根目录（禁止 CDN，资源全部本地）
app.use(express.static(path.join(__dirname, '..')));

// 统一响应
function jjnOk(res, data = null, message = 'ok') {
  res.json({ code: 0, message, data });
}
function jjnErr(res, code, message, httpStatus = 200) {
  res.status(httpStatus).json({ code, message, data: null });
}

// 鉴权中间件：校验 token，未登录返回 401
function jjnAuth(req, res, next) {
  const token = (req.headers.authorization || '').replace('Bearer ', '');
  const row = token
    ? db.prepare('SELECT * FROM jjn_tokens WHERE token = ? AND expires_at > ?').get(token, jjnNow())
    : null;
  if (!row) return jjnErr(res, 401, '未登录或登录已过期');
  const user = db.prepare('SELECT id, username, nickname, role FROM jjn_users WHERE id = ?').get(row.user_id);
  if (!user) return jjnErr(res, 401, '用户不存在');
  req.jjnUser = user;
  next();
}
// 管理员鉴权：登录 + role = admin
function jjnAdminAuth(req, res, next) {
  jjnAuth(req, res, () => {
    if (req.jjnUser.role !== 'admin') return jjnErr(res, 403, '无管理员权限');
    next();
  });
}

// 解析 shop 行（JSON 字段）
const jjnParseShop = s => s && ({ ...s, pics: JSON.parse(s.pics || '[]'), tags: JSON.parse(s.tags || '[]') });

// ================= 前台接口 =================

// 1. 分类列表
app.get('/api/categories', (req, res) => {
  const list = db.prepare('SELECT * FROM jjn_categories ORDER BY sort').all();
  jjnOk(res, list);
});

// 2. 店铺分页列表（支持分类筛选与排序：default/rating/sales/price）
app.get('/api/shops/list', (req, res) => {
  const page = Math.max(1, +req.query.page || 1);
  const size = Math.min(20, +req.query.size || 10);
  const catId = +req.query.categoryId || 0;
  const orders = {
    default: 'sales DESC', rating: 'rating DESC', sales: 'sales DESC', price: 'avg_price ASC'
  };
  const order = orders[req.query.sort] || orders.default;
  const where = catId ? 'WHERE category_id = ?' : '';
  const params = catId ? [catId] : [];
  const total = db.prepare(`SELECT COUNT(*) AS c FROM jjn_shops ${where}`).get(...params).c;
  const list = db.prepare(
    `SELECT s.*, c.name AS category_name FROM jjn_shops s
     JOIN jjn_categories c ON s.category_id = c.id ${where}
     ORDER BY ${order} LIMIT ? OFFSET ?`
  ).all(...params, size, (page - 1) * size);
  jjnOk(res, { total, page, size, list: list.map(jjnParseShop) });
});

// 3. 店铺详情（按 id）
app.get('/api/shops/detail', (req, res) => {
  const row = db.prepare(
    `SELECT s.*, c.name AS category_name FROM jjn_shops s
     JOIN jjn_categories c ON s.category_id = c.id WHERE s.id = ?`
  ).get(+req.query.id || 0);
  if (!row) return jjnErr(res, 404, '店铺不存在');
  jjnOk(res, jjnParseShop(row));
});

// 4. 搜索接口（关键词过滤 + 分页）
app.get('/api/shops/search', (req, res) => {
  const kw = (req.query.kw || '').trim();
  const page = Math.max(1, +req.query.page || 1);
  const size = Math.min(20, +req.query.size || 10);
  if (!kw) return jjnOk(res, { total: 0, page, size, list: [] });
  const like = `%${kw}%`;
  const total = db.prepare(
    'SELECT COUNT(*) AS c FROM jjn_shops WHERE name LIKE ? OR intro LIKE ? OR tags LIKE ?'
  ).get(like, like, like).c;
  const list = db.prepare(
    `SELECT s.*, c.name AS category_name FROM jjn_shops s
     JOIN jjn_categories c ON s.category_id = c.id
     WHERE s.name LIKE ? OR s.intro LIKE ? OR s.tags LIKE ?
     ORDER BY s.rating DESC LIMIT ? OFFSET ?`
  ).all(like, like, like, size, (page - 1) * size);
  jjnOk(res, { total, page, size, list: list.map(jjnParseShop) });
});

// 5. 评论列表（按店铺）
app.get('/api/comments', (req, res) => {
  const shopId = +req.query.shopId || 0;
  const page = Math.max(1, +req.query.page || 1);
  const size = Math.min(20, +req.query.size || 10);
  const total = db.prepare('SELECT COUNT(*) AS c FROM jjn_comments WHERE shop_id = ?').get(shopId).c;
  const list = db.prepare(
    'SELECT * FROM jjn_comments WHERE shop_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?'
  ).all(shopId, size, (page - 1) * size);
  jjnOk(res, { total, page, size, list });
});

// 6. 发布评价（需登录）
app.post('/api/comments', jjnAuth, (req, res) => {
  const shopId = +req.body.shopId || 0;
  const rating = Math.min(5, Math.max(1, +req.body.rating || 5));
  const content = (req.body.content || '').trim();
  if (!shopId || !content) return jjnErr(res, 400, '店铺与评价内容不能为空');
  const shop = db.prepare('SELECT id FROM jjn_shops WHERE id = ?').get(shopId);
  if (!shop) return jjnErr(res, 404, '店铺不存在');
  db.prepare('INSERT INTO jjn_comments (shop_id, user_id, username, rating, content) VALUES (?,?,?,?,?)')
    .run(shopId, req.jjnUser.id, req.jjnUser.nickname || req.jjnUser.username, rating, content);
  jjnOk(res, null, '发布成功');
});

// 7. 注册（校验用户名唯一性）
app.post('/api/user/register', (req, res) => {
  const username = (req.body.username || '').trim();
  const password = req.body.password || '';
  if (!/^\w{3,12}$/.test(username)) return jjnErr(res, 400, '用户名需为3-12位字母数字下划线');
  if (!/^(?=.*[a-zA-Z])(?=.*\d).{6,16}$/.test(password)) return jjnErr(res, 400, '密码需6-16位且包含字母和数字');
  const exists = db.prepare('SELECT id FROM jjn_users WHERE username = ?').get(username);
  if (exists) return jjnErr(res, 400, '用户名已被注册');
  db.prepare('INSERT INTO jjn_users (username, password, nickname) VALUES (?,?,?)')
    .run(username, jjnHashPwd(password), username);
  jjnOk(res, null, '注册成功');
});

// 8. 登录（返回 token 与用户信息，token 存 jjn_tokens 表）
app.post('/api/user/login', (req, res) => {
  const username = (req.body.username || '').trim();
  const password = req.body.password || '';
  const user = db.prepare('SELECT * FROM jjn_users WHERE username = ?').get(username);
  if (!user || user.password !== jjnHashPwd(password)) return jjnErr(res, 400, '用户名或密码错误');
  const token = jjnToken();
  const expires = jjnNow() + 7 * 86400000; // 7 天
  db.prepare('INSERT INTO jjn_tokens (token, user_id, expires_at) VALUES (?,?,?)').run(token, user.id, expires);
  jjnOk(res, {
    token, expiresAt: expires,
    user: { id: user.id, username: user.username, nickname: user.nickname, role: user.role, createdAt: user.created_at }
  }, '登录成功');
});

// 9. 退出登录
app.post('/api/user/logout', jjnAuth, (req, res) => {
  const token = (req.headers.authorization || '').replace('Bearer ', '');
  db.prepare('DELETE FROM jjn_tokens WHERE token = ?').run(token);
  jjnOk(res, null, '已退出');
});

// 10. 个人信息（需登录）
app.get('/api/user/profile', jjnAuth, (req, res) => {
  const user = db.prepare('SELECT id, username, nickname, phone, role, created_at FROM jjn_users WHERE id = ?')
    .get(req.jjnUser.id);
  jjnOk(res, user);
});

// 11. 收藏切换（需登录）
app.post('/api/user/favorite', jjnAuth, (req, res) => {
  const shopId = +req.body.shopId || 0;
  const shop = db.prepare('SELECT id FROM jjn_shops WHERE id = ?').get(shopId);
  if (!shop) return jjnErr(res, 404, '店铺不存在');
  const fav = db.prepare('SELECT id FROM jjn_favorites WHERE user_id = ? AND shop_id = ?')
    .get(req.jjnUser.id, shopId);
  if (fav) {
    db.prepare('DELETE FROM jjn_favorites WHERE id = ?').run(fav.id);
    db.prepare('UPDATE jjn_shops SET fav_count = MAX(0, fav_count - 1) WHERE id = ?').run(shopId);
    return jjnOk(res, { favorited: false }, '已取消收藏');
  }
  db.prepare('INSERT INTO jjn_favorites (user_id, shop_id) VALUES (?,?)').run(req.jjnUser.id, shopId);
  db.prepare('UPDATE jjn_shops SET fav_count = fav_count + 1 WHERE id = ?').run(shopId);
  jjnOk(res, { favorited: true }, '收藏成功');
});

// 12. 我的收藏列表（需登录）
app.get('/api/user/favorites', jjnAuth, (req, res) => {
  const list = db.prepare(
    `SELECT s.*, c.name AS category_name FROM jjn_favorites f
     JOIN jjn_shops s ON f.shop_id = s.id
     JOIN jjn_categories c ON s.category_id = c.id
     WHERE f.user_id = ? ORDER BY f.created_at DESC`
  ).all(req.jjnUser.id);
  jjnOk(res, list.map(jjnParseShop));
});

// 13. 个人中心统计（需登录）
app.get('/api/user/stats', jjnAuth, (req, res) => {
  const fav = db.prepare('SELECT COUNT(*) AS c FROM jjn_favorites WHERE user_id = ?').get(req.jjnUser.id).c;
  const cmt = db.prepare('SELECT COUNT(*) AS c FROM jjn_comments WHERE user_id = ?').get(req.jjnUser.id).c;
  const user = db.prepare('SELECT created_at FROM jjn_users WHERE id = ?').get(req.jjnUser.id);
  const days = Math.max(1, Math.floor((jjnNow() - new Date(user.created_at).getTime()) / 86400000));
  jjnOk(res, { favCount: fav, commentCount: cmt, days });
});

// ================= 后台接口（需管理员 token） =================

// 14. 店铺管理：列表（搜索+分页）
app.get('/api/admin/shops', jjnAdminAuth, (req, res) => {
  const kw = (req.query.kw || '').trim();
  const page = Math.max(1, +req.query.page || 1);
  const size = Math.min(50, +req.query.size || 8);
  const like = `%${kw}%`;
  const where = kw ? 'WHERE s.name LIKE ?' : '';
  const params = kw ? [like] : [];
  const total = db.prepare(`SELECT COUNT(*) AS c FROM jjn_shops s ${where}`).get(...params).c;
  const list = db.prepare(
    `SELECT s.*, c.name AS category_name FROM jjn_shops s
     JOIN jjn_categories c ON s.category_id = c.id ${where}
     ORDER BY s.id DESC LIMIT ? OFFSET ?`
  ).all(...params, size, (page - 1) * size);
  jjnOk(res, { total, page, size, list: list.map(jjnParseShop) });
});

// 15. 店铺管理：新增
app.post('/api/admin/shops', jjnAdminAuth, (req, res) => {
  const b = req.body;
  if (!b.name || !b.category_id) return jjnErr(res, 400, '店铺名称与分类不能为空');
  const info = db.prepare(
    `INSERT INTO jjn_shops (category_id, name, cover, pics, rating, avg_price, area, address, phone, hours, tags, intro, sales)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`
  ).run(
    +b.category_id, b.name, b.cover || 'images/jjn_food1.svg',
    JSON.stringify(b.pics && b.pics.length ? b.pics : [b.cover || 'images/jjn_food1.svg']),
    +b.rating || 4, +b.avg_price || 50, b.area || '', b.address || '', b.phone || '', b.hours || '',
    JSON.stringify(b.tags || []), b.intro || '', +b.sales || 0
  );
  jjnOk(res, { id: info.lastInsertRowid }, '新增成功');
});

// 16. 店铺管理：修改
app.put('/api/admin/shops/:id', jjnAdminAuth, (req, res) => {
  const id = +req.params.id;
  const shop = db.prepare('SELECT * FROM jjn_shops WHERE id = ?').get(id);
  if (!shop) return jjnErr(res, 404, '店铺不存在');
  const b = req.body;
  const merge = (val, fallback) => (val === undefined ? fallback : val);
  const cover = merge(b.cover, shop.cover);
  db.prepare(
    `UPDATE jjn_shops SET category_id=?, name=?, cover=?, pics=?, rating=?, avg_price=?,
     area=?, address=?, phone=?, hours=?, tags=?, intro=?, sales=? WHERE id=?`
  ).run(
    +(merge(b.category_id, shop.category_id)), merge(b.name, shop.name), cover,
    JSON.stringify(merge(b.pics, JSON.parse(shop.pics))), +(merge(b.rating, shop.rating)),
    +(merge(b.avg_price, shop.avg_price)), merge(b.area, shop.area), merge(b.address, shop.address),
    merge(b.phone, shop.phone), merge(b.hours, shop.hours),
    JSON.stringify(merge(b.tags, JSON.parse(shop.tags))), merge(b.intro, shop.intro),
    +(merge(b.sales, shop.sales)), id
  );
  jjnOk(res, null, '修改成功');
});

// 17. 店铺管理：删除
app.delete('/api/admin/shops/:id', jjnAdminAuth, (req, res) => {
  const id = +req.params.id;
  const shop = db.prepare('SELECT id FROM jjn_shops WHERE id = ?').get(id);
  if (!shop) return jjnErr(res, 404, '店铺不存在');
  db.prepare('DELETE FROM jjn_shops WHERE id = ?').run(id);
  db.prepare('DELETE FROM jjn_comments WHERE shop_id = ?').run(id);
  db.prepare('DELETE FROM jjn_favorites WHERE shop_id = ?').run(id);
  jjnOk(res, null, '删除成功');
});

// 18. 分类管理：列表（含店铺数）
app.get('/api/admin/categories', jjnAdminAuth, (req, res) => {
  const kw = (req.query.kw || '').trim();
  const like = `%${kw}%`;
  const where = kw ? 'WHERE c.name LIKE ?' : '';
  const params = kw ? [like] : [];
  const list = db.prepare(
    `SELECT c.*, (SELECT COUNT(*) FROM jjn_shops s WHERE s.category_id = c.id) AS shop_count
     FROM jjn_categories c ${where} ORDER BY c.sort`
  ).all(...params);
  jjnOk(res, list);
});

// 19. 分类管理：新增
app.post('/api/admin/categories', jjnAdminAuth, (req, res) => {
  const name = (req.body.name || '').trim();
  if (!name) return jjnErr(res, 400, '分类名称不能为空');
  const exists = db.prepare('SELECT id FROM jjn_categories WHERE name = ?').get(name);
  if (exists) return jjnErr(res, 400, '分类已存在');
  const info = db.prepare('INSERT INTO jjn_categories (name, sort) VALUES (?,?)')
    .run(name, +req.body.sort || 0);
  jjnOk(res, { id: info.lastInsertRowid }, '新增成功');
});

// 20. 分类管理：修改
app.put('/api/admin/categories/:id', jjnAdminAuth, (req, res) => {
  const id = +req.params.id;
  const cat = db.prepare('SELECT * FROM jjn_categories WHERE id = ?').get(id);
  if (!cat) return jjnErr(res, 404, '分类不存在');
  db.prepare('UPDATE jjn_categories SET name=?, sort=? WHERE id=?')
    .run((req.body.name || cat.name).trim(), req.body.sort === undefined ? cat.sort : +req.body.sort, id);
  jjnOk(res, null, '修改成功');
});

// 21. 分类管理：删除
app.delete('/api/admin/categories/:id', jjnAdminAuth, (req, res) => {
  const id = +req.params.id;
  const used = db.prepare('SELECT COUNT(*) AS c FROM jjn_shops WHERE category_id = ?').get(id).c;
  if (used > 0) return jjnErr(res, 400, '该分类下还有店铺，无法删除');
  db.prepare('DELETE FROM jjn_categories WHERE id = ?').run(id);
  jjnOk(res, null, '删除成功');
});

// 22. 评论管理：列表（搜索+分页）
app.get('/api/admin/comments', jjnAdminAuth, (req, res) => {
  const kw = (req.query.kw || '').trim();
  const page = Math.max(1, +req.query.page || 1);
  const size = Math.min(50, +req.query.size || 8);
  const like = `%${kw}%`;
  const where = kw ? 'WHERE m.content LIKE ? OR s.name LIKE ? OR m.username LIKE ?' : '';
  const params = kw ? [like, like, like] : [];
  const total = db.prepare(
    `SELECT COUNT(*) AS c FROM jjn_comments m JOIN jjn_shops s ON m.shop_id = s.id ${where}`
  ).get(...params).c;
  const list = db.prepare(
    `SELECT m.*, s.name AS shop_name FROM jjn_comments m
     JOIN jjn_shops s ON m.shop_id = s.id ${where}
     ORDER BY m.created_at DESC LIMIT ? OFFSET ?`
  ).all(...params, size, (page - 1) * size);
  jjnOk(res, { total, page, size, list });
});

// 23. 评论管理：新增
app.post('/api/admin/comments', jjnAdminAuth, (req, res) => {
  const shopId = +req.body.shop_id || 0;
  const userId = +req.body.user_id || 0;
  const user = db.prepare('SELECT * FROM jjn_users WHERE id = ?').get(userId);
  if (!shopId || !user) return jjnErr(res, 400, '店铺与用户不能为空');
  const content = (req.body.content || '').trim();
  if (!content) return jjnErr(res, 400, '评价内容不能为空');
  db.prepare('INSERT INTO jjn_comments (shop_id, user_id, username, rating, content) VALUES (?,?,?,?,?)')
    .run(shopId, userId, user.nickname || user.username, Math.min(5, Math.max(1, +req.body.rating || 5)), content);
  jjnOk(res, null, '新增成功');
});

// 24. 评论管理：修改
app.put('/api/admin/comments/:id', jjnAdminAuth, (req, res) => {
  const id = +req.params.id;
  const cmt = db.prepare('SELECT * FROM jjn_comments WHERE id = ?').get(id);
  if (!cmt) return jjnErr(res, 404, '评论不存在');
  db.prepare('UPDATE jjn_comments SET rating=?, content=? WHERE id=?')
    .run(+req.body.rating || cmt.rating, (req.body.content || cmt.content).trim(), id);
  jjnOk(res, null, '修改成功');
});

// 25. 评论管理：删除
app.delete('/api/admin/comments/:id', jjnAdminAuth, (req, res) => {
  const id = +req.params.id;
  const cmt = db.prepare('SELECT id FROM jjn_comments WHERE id = ?').get(id);
  if (!cmt) return jjnErr(res, 404, '评论不存在');
  db.prepare('DELETE FROM jjn_comments WHERE id = ?').run(id);
  jjnOk(res, null, '删除成功');
});

// 26. 用户管理：列表（搜索+分页）
app.get('/api/admin/users', jjnAdminAuth, (req, res) => {
  const kw = (req.query.kw || '').trim();
  const page = Math.max(1, +req.query.page || 1);
  const size = Math.min(50, +req.query.size || 8);
  const like = `%${kw}%`;
  const where = kw ? 'WHERE username LIKE ? OR nickname LIKE ?' : '';
  const params = kw ? [like, like] : [];
  const total = db.prepare(`SELECT COUNT(*) AS c FROM jjn_users ${where}`).get(...params).c;
  const list = db.prepare(
    `SELECT id, username, nickname, phone, role, created_at FROM jjn_users ${where}
     ORDER BY id LIMIT ? OFFSET ?`
  ).all(...params, size, (page - 1) * size);
  jjnOk(res, { total, page, size, list });
});

// 27. 用户管理：新增
app.post('/api/admin/users', jjnAdminAuth, (req, res) => {
  const username = (req.body.username || '').trim();
  const password = req.body.password || '';
  if (!/^\w{3,12}$/.test(username)) return jjnErr(res, 400, '用户名需为3-12位字母数字下划线');
  if (!/^(?=.*[a-zA-Z])(?=.*\d).{6,16}$/.test(password)) return jjnErr(res, 400, '密码需6-16位且包含字母和数字');
  const exists = db.prepare('SELECT id FROM jjn_users WHERE username = ?').get(username);
  if (exists) return jjnErr(res, 400, '用户名已存在');
  db.prepare('INSERT INTO jjn_users (username, password, nickname, phone, role) VALUES (?,?,?,?,?)')
    .run(username, jjnHashPwd(password), req.body.nickname || username, req.body.phone || '', req.body.role === 'admin' ? 'admin' : 'user');
  jjnOk(res, null, '新增成功');
});

// 28. 用户管理：修改（可选重置密码）
app.put('/api/admin/users/:id', jjnAdminAuth, (req, res) => {
  const id = +req.params.id;
  const user = db.prepare('SELECT * FROM jjn_users WHERE id = ?').get(id);
  if (!user) return jjnErr(res, 404, '用户不存在');
  db.prepare('UPDATE jjn_users SET nickname=?, phone=?, role=? WHERE id=?')
    .run(req.body.nickname ?? user.nickname, req.body.phone ?? user.phone,
      req.body.role === 'admin' ? 'admin' : 'user', id);
  if (req.body.password) {
    if (!/^(?=.*[a-zA-Z])(?=.*\d).{6,16}$/.test(req.body.password)) return jjnErr(res, 400, '密码需6-16位且包含字母和数字');
    db.prepare('UPDATE jjn_users SET password=? WHERE id=?').run(jjnHashPwd(req.body.password), id);
  }
  jjnOk(res, null, '修改成功');
});

// 29. 用户管理：删除
app.delete('/api/admin/users/:id', jjnAdminAuth, (req, res) => {
  const id = +req.params.id;
  if (id === req.jjnUser.id) return jjnErr(res, 400, '不能删除自己');
  const user = db.prepare('SELECT id FROM jjn_users WHERE id = ?').get(id);
  if (!user) return jjnErr(res, 404, '用户不存在');
  db.prepare('DELETE FROM jjn_users WHERE id = ?').run(id);
  db.prepare('DELETE FROM jjn_favorites WHERE user_id = ?').run(id);
  db.prepare('DELETE FROM jjn_comments WHERE user_id = ?').run(id);
  db.prepare('DELETE FROM jjn_tokens WHERE user_id = ?').run(id);
  jjnOk(res, null, '删除成功');
});

// 30. 元数据：店铺/用户下拉列表（评论表单用）
app.get('/api/admin/meta', jjnAdminAuth, (req, res) => {
  const shops = db.prepare('SELECT id, name FROM jjn_shops ORDER BY id').all();
  const users = db.prepare('SELECT id, username, nickname FROM jjn_users ORDER BY id').all();
  jjnOk(res, { shops, users });
});

// 31. 仪表盘统计（图表数据必须来自本接口，不得写死）
app.get('/api/admin/stat/overview', jjnAdminAuth, (req, res) => {
  const shopCount = db.prepare('SELECT COUNT(*) AS c FROM jjn_shops').get().c;
  const userCount = db.prepare('SELECT COUNT(*) AS c FROM jjn_users').get().c;
  const commentCount = db.prepare('SELECT COUNT(*) AS c FROM jjn_comments').get().c;
  const favCount = db.prepare('SELECT COUNT(*) AS c FROM jjn_favorites').get().c;
  const byCategory = db.prepare(
    `SELECT c.name, COUNT(s.id) AS value FROM jjn_categories c
     LEFT JOIN jjn_shops s ON s.category_id = c.id GROUP BY c.id ORDER BY c.sort`
  ).all();
  const ratingDist = db.prepare(
    `SELECT CAST(ROUND(rating) AS INTEGER) AS level, COUNT(*) AS value FROM jjn_shops GROUP BY level ORDER BY level`
  ).all();
  const weekComments = [];
  for (let i = 6; i >= 0; i--) {
    const day = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
    const c = db.prepare(
      `SELECT COUNT(*) AS c FROM jjn_comments WHERE substr(created_at, 1, 10) <= ?
       AND substr(created_at, 1, 10) >= ?`
    ).get(day, day).c;
    weekComments.push({ date: day.slice(5), value: c });
  }
  const hotShops = db.prepare('SELECT name, fav_count AS value FROM jjn_shops ORDER BY fav_count DESC LIMIT 5').all();
  jjnOk(res, { shopCount, userCount, commentCount, favCount, byCategory, ratingDist, weekComments, hotShops });
});

// 404 兜底
app.use((req, res) => jjnErr(res, 404, '接口不存在'));

app.listen(PORT, () => {
  console.log(`觅食点评后端已启动：http://localhost:${PORT}`);
  console.log('管理员账号：jjn_admin / admin123');
});
