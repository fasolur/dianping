/**
 * 姓名：冀佳宁  学号：24002120625  时间：2026-12
 * 数据库初始化脚本：创建 SQLite 数据库（node:sqlite 内置模块）并写入测试数据
 * 表名均以 jjn_ 开头（命名规范见 agents.md）
 * 运行：node jjn_db.js
 */
const { DatabaseSync } = require('node:sqlite');
const crypto = require('node:crypto');
const path = require('node:path');

const DB_PATH = path.join(__dirname, 'jjn_dianping.db');

// 密码加密存储：sha256(密码 + 盐)
const jjnSalt = 'jjn_dianping_2026';
function jjnHashPwd(pwd) {
  return crypto.createHash('sha256').update(pwd + jjnSalt).digest('hex');
}

const db = new DatabaseSync(DB_PATH);

// ---------- 建表 ----------
db.exec(`
CREATE TABLE IF NOT EXISTS jjn_categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  sort INTEGER DEFAULT 0
);
CREATE TABLE IF NOT EXISTS jjn_shops (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  category_id INTEGER NOT NULL,
  name TEXT NOT NULL,
  cover TEXT NOT NULL,
  pics TEXT DEFAULT '[]',
  rating REAL DEFAULT 4.0,
  avg_price INTEGER DEFAULT 50,
  area TEXT DEFAULT '',
  address TEXT DEFAULT '',
  phone TEXT DEFAULT '',
  hours TEXT DEFAULT '',
  tags TEXT DEFAULT '[]',
  intro TEXT DEFAULT '',
  sales INTEGER DEFAULT 0,
  fav_count INTEGER DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now','localtime'))
);
CREATE TABLE IF NOT EXISTS jjn_users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  nickname TEXT DEFAULT '',
  phone TEXT DEFAULT '',
  role TEXT DEFAULT 'user',
  created_at TEXT DEFAULT (datetime('now','localtime'))
);
CREATE TABLE IF NOT EXISTS jjn_comments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  shop_id INTEGER NOT NULL,
  user_id INTEGER,
  username TEXT NOT NULL,
  rating INTEGER DEFAULT 5,
  content TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now','localtime'))
);
CREATE TABLE IF NOT EXISTS jjn_favorites (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  shop_id INTEGER NOT NULL,
  created_at TEXT DEFAULT (datetime('now','localtime'))
);
CREATE TABLE IF NOT EXISTS jjn_tokens (
  token TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
`);

// ---------- 清空旧数据（重建时使用） ----------
for (const t of ['jjn_categories','jjn_shops','jjn_users','jjn_comments','jjn_favorites']) {
  db.exec(`DELETE FROM ${t}`);
}

// ---------- 分类 ----------
const cats = ['火锅','日料','烧烤','西餐','甜品饮品','小吃快餐'];
const catStmt = db.prepare('INSERT INTO jjn_categories (name, sort) VALUES (?, ?)');
cats.forEach((c, i) => catStmt.run(c, i));

// ---------- 店铺 ----------
const shops = [
  { category:'火锅', name:'老码头火锅（中山广场店）', cover:'images/jjn_food1.svg', pics:['images/jjn_food1.svg','images/jjn_food2.svg','images/jjn_food3.svg'], rating:4.8, avg_price:98, area:'中山区', address:'中山区中山广场安稳巷15号', phone:'0411-82801234', hours:'10:30-22:30', tags:['牛油锅底','鲜毛肚','深夜营业'], intro:'老码头火锅主打地道川渝风味，牛油锅底选用汉源花椒与石柱红辣椒慢火熬制 6 小时，麻辣鲜香。招牌鲜毛肚每日现进现切，七上八下 15 秒即可入口，脆嫩弹牙。店内为复古码头风格装修，适合朋友聚餐与家庭聚会。', sales:2314, fav_count:312 },
  { category:'火锅', name:'捞小妹椰子鸡火锅', cover:'images/jjn_food2.svg', pics:['images/jjn_food2.svg','images/jjn_food5.svg'], rating:4.6, avg_price:76, area:'沙河口区', address:'沙河口区西安路90号罗斯福4楼', phone:'0411-84562345', hours:'11:00-21:30', tags:['椰子鸡','清甜锅底','养生'], intro:'三个椰子一只鸡的海南吃法，文昌鸡肉质紧实，椰子水锅底清甜回甘，配竹荪和马蹄更鲜。蘸料用小青桔+沙姜+生抽，解腻提鲜。环境清新，是清淡火锅的首选。', sales:1587, fav_count:201 },
  { category:'日料', name:'鮨一日本料理（南山路店）', cover:'images/jjn_food3.svg', pics:['images/jjn_food3.svg','images/jjn_food4.svg'], rating:4.9, avg_price:268, area:'中山区', address:'中山区南山路129号', phone:'0411-82345678', hours:'11:30-14:00, 17:00-21:30', tags:['omakase','鲜活海胆','板前料理'], intro:'主理人师从东京筑地师傅二十年，坚持每日空运食材。午间定食高性价比，晚间 omakase 十二道贯旨寿司层层递进。现开海胆、大腹金枪鱼入口即化，是大连日料天花板之一。', sales:876, fav_count:456 },
  { category:'日料', name:'元气寿司工厂（和平广场店）', cover:'images/jjn_food4.svg', pics:['images/jjn_food4.svg','images/jjn_food6.svg'], rating:4.4, avg_price:65, area:'沙河口区', address:'沙河口区中山路427号和平广场3楼', phone:'0411-84334567', hours:'10:00-21:30', tags:['回转寿司','高性价比','亲子友好'], intro:'回转传送带上百种寿司随心取，三文鱼腩、炙烤蟹棒、玉子烧都是招牌。单品 6 元起，人均 65 元吃到扶墙出。适合学生党与带娃家庭。', sales:1902, fav_count:154 },
  { category:'烧烤', name:'老大连海鲜烧烤（星海店）', cover:'images/jjn_food5.svg', pics:['images/jjn_food5.svg','images/jjn_food1.svg'], rating:4.7, avg_price:88, area:'沙河口区', address:'沙河口区滨河街12号（星海公园东门）', phone:'0411-84677890', hours:'16:00-02:00', tags:['海鲜烧烤','碳烤生蚝','啤酒搭档'], intro:'大连人自己的烧烤，海鲜是绝对主角：碳烤生蚝肥美多汁，烤大虾外壳酥脆，锡纸烤扇贝蒜香浓郁。配一扎原浆啤酒，就是夏天的味道。营业到凌晨两点，夜宵圣地。', sales:2567, fav_count:389 },
  { category:'烧烤', name:'炭火研究所·烤肉酒场', cover:'images/jjn_food6.svg', pics:['images/jjn_food6.svg','images/jjn_food2.svg'], rating:4.5, avg_price:95, area:'甘井子区', address:'甘井子区亿合城购物中心5楼', phone:'0411-86511234', hours:'11:00-23:00', tags:['厚切牛舌','果木炭火','精酿啤酒'], intro:'果木炭火现烤，厚切牛舌5毫米厚却不柴，蘸玫瑰盐最提香。牛五花、横膈膜、厚切猪颈肉盲点不踩雷。工业风装修，精酿啤酒墙有 20 多款可选。', sales:1320, fav_count:178 },
  { category:'西餐', name:'蓝海之云海景西餐厅', cover:'images/jjn_food7.svg', pics:['images/jjn_food7.svg','images/jjn_food8.svg'], rating:4.8, avg_price:188, area:'中山区', address:'中山区人民路15号26层', phone:'0411-82564321', hours:'11:00-22:00', tags:['海景落地窗','约会圣地','战斧牛排'], intro:'26 层高空海景，落地窗正对大连湾，日落时分最抢手。战斧牛排果木香浓郁，惠灵顿酥皮松脆。服务贴心，纪念日还会赠送定制甜品，约会首选。', sales:654, fav_count:512 },
  { category:'西餐', name:'布鲁克林美式餐吧', cover:'images/jjn_food8.svg', pics:['images/jjn_food8.svg','images/jjn_food7.svg'], rating:4.3, avg_price:78, area:'高新园区', address:'高新园区万达广场金街A区22号', phone:'0411-84755678', hours:'11:00-24:00', tags:['手工汉堡','美式烤肋排','看球酒吧'], intro:'10 汉堡胚每日现烤，牛肉饼现煎锁汁，芝士瀑布拉丝。美式烤肋排低温慢煮 8 小时再上火猛烤，脱骨即食。大屏幕直播球赛，氛围拉满。', sales:1108, fav_count:132 },
  { category:'甜品饮品', name:'芋见手作（青泥洼桥店）', cover:'images/jjn_food9.svg', pics:['images/jjn_food9.svg','images/jjn_food10.svg'], rating:4.7, avg_price:25, area:'中山区', address:'中山区青泥洼桥大商步行街东巷', phone:'0411-83662345', hours:'10:00-22:00', tags:['手作芋泥','鲜奶麻薯','低糖选项'], intro:'每天现蒸现捣的芋泥，绵密不甜腻。招牌芋泥厚奶用鲜奶打底，配上 QQ 弹弹的鲜奶麻薯。全系列可选三分糖，怕胖星人也无负担。', sales:3456, fav_count:267 },
  { category:'甜品饮品', name:'六瓣花日式甜品屋', cover:'images/jjn_food10.svg', pics:['images/jjn_food10.svg','images/jjn_food9.svg'], rating:4.6, avg_price:42, area:'西岗区', address:'西岗区恒隆广场4楼401', phone:'0411-83703456', hours:'10:00-21:30', tags:['抹茶千层','日式和风','下午茶'], intro:'宇治抹茶直采，千层皮薄如纸共十八层。白玉丸子配现打抹茶奶油，微苦回甘。店内有榻榻米卡座，适合闺蜜下午茶。', sales:1876, fav_count:223 },
  { category:'小吃快餐', name:'壹中面馆·大连焖子面', cover:'images/jjn_food11.svg', pics:['images/jjn_food11.svg','images/jjn_food12.svg'], rating:4.5, avg_price:22, area:'中山区', address:'中山区天津街301号', phone:'0411-82234567', hours:'07:00-20:30', tags:['大连焖子','创新面馆','本地特色'], intro:'把大连人从小吃到大的焖子装进面碗：焦香焖子+芝麻酱+蒜汁浇在手工面上，一口下去满是小时候的味道。再加一勺辣油，本地人直呼地道。', sales:4210, fav_count:356 },
  { category:'小吃快餐', name:'阿强肠粉王', cover:'images/jjn_food12.svg', pics:['images/jjn_food12.svg','images/jjn_food11.svg'], rating:4.4, avg_price:18, area:'沙河口区', address:'沙河口区黄河路977号', phone:'0411-84445678', hours:'06:30-19:00', tags:['现拉肠粉',' Brunch ','平价早餐'], intro:'米浆每日现磨，肠粉现点现拉，90 秒出餐。鲜虾肠粉虾仁弹牙，豉油清甜。人均 18 元吃饱，是附近上班族的秘密早餐基地。', sales:5123, fav_count:189 },
  { category:'小吃快餐', name:' gastropub 深夜食堂·炸串拌饭', cover:'images/jjn_food1.svg', pics:['images/jjn_food1.svg','images/jjn_food5.svg'], rating:4.2, avg_price:32, area:'甘井子区', address:'甘井子区山东路87号', phone:'0411-86552345', hours:'17:00-01:00', tags:['炸串','拌饭','深夜食堂'], intro:'白糖拌炸串是灵魂吃法，甜辣交织。牛肉拌饭用石锅现焖，锅巴焦香。深夜营业到凌晨一点，下班后的治愈食堂。', sales:2890, fav_count:145 }
];
const shopStmt = db.prepare(`INSERT INTO jjn_shops
  (category_id, name, cover, pics, rating, avg_price, area, address, phone, hours, tags, intro, sales, fav_count, created_at)
  VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`);
const catId = name => cats.indexOf(name) + 1;
const now = new Date();
shops.forEach((s, i) => {
  const d = new Date(now - (i * 9 + 3) * 86400000);
  shopStmt.run(
    catId(s.category), s.name, s.cover, JSON.stringify(s.pics), s.rating, s.avg_price,
    s.area, s.address, s.phone, s.hours, JSON.stringify(s.tags), s.intro, s.sales, s.fav_count,
    d.toISOString().slice(0, 19).replace('T', ' ')
  );
});

// ---------- 用户 ----------
const userStmt = db.prepare('INSERT INTO jjn_users (username, password, nickname, phone, role, created_at) VALUES (?,?,?,?,?,?)');
const users = [
  ['jjn_admin', jjnHashPwd('admin123'), '管理员', '13800000001', 'admin', '2026-10-10 09:00:00'],
  ['jjn_foodie01', jjnHashPwd('abc123'), '干饭小能手', '13800000002', 'user', '2026-10-15 12:30:00'],
  ['jjn_cat2026', jjnHashPwd('abc123'), '喵呜爱吃饭', '13800000003', 'user', '2026-11-01 18:20:00'],
  ['jjn_dashu', jjnHashPwd('abc123'), '大叔不吃香菜', '13800000004', 'user', '2026-11-20 08:15:00'],
  ['jjn_tangtang', jjnHashPwd('abc123'), '甜甜圈本圈', '13800000005', 'user', '2026-12-01 20:40:00']
];
users.forEach(u => userStmt.run(...u));

// ---------- 评论（近 7 天分布，供仪表盘折线图使用） ----------
const commentStmt = db.prepare('INSERT INTO jjn_comments (shop_id, user_id, username, rating, content, created_at) VALUES (?,?,?,?,?,?)');
const cmts = [
  [1, 2, 'jjn_foodie01', 5, '毛肚真的绝！锅底麻辣够劲，服务还主动送了冰粉，五星好评！', 1],
  [1, 3, 'jjn_cat2026', 4, '环境很有码头风情，就是高峰期排队有点久，建议错峰。', 2],
  [3, 2, 'jjn_foodie01', 5, '海胆现开，鲜到眉毛掉下来，omakase 值得！', 1],
  [3, 4, 'jjn_dashu', 5, '板前体验一流，师傅会讲每贯寿司的来历，吃完学到很多。', 4],
  [5, 3, 'jjn_cat2026', 5, '碳烤生蚝太肥了！配原浆啤酒，海边城市的快乐懂的都懂。', 0],
  [5, 5, 'jjn_tangtang', 4, '烤大虾好评，扇贝蒜味略重，整体很棒，夜宵首选。', 2],
  [7, 4, 'jjn_dashu', 5, '日落时分的海景无敌，牛排火候精准，求婚成功哈哈哈。', 3],
  [7, 5, 'jjn_tangtang', 5, '惠灵顿牛排酥皮绝了，甜品也精致，约会必来。', 5],
  [9, 2, 'jjn_foodie01', 5, '芋泥控狂喜！厚奶不齁甜，麻薯软糯，一周喝了三次。', 0],
  [11, 3, 'jjn_cat2026', 4, '焖子面创意满分，芝麻酱浓郁，分量实在，就是中午人多。', 1],
  [11, 5, 'jjn_tangtang', 5, '作为大连人表示这就是童年的味道，辣油必加！', 4],
  [12, 4, 'jjn_dashu', 4, '肠粉皮很薄很滑，虾仁给得多，早餐好去处。', 2],
  [2, 5, 'jjn_tangtang', 4, '椰子鸡清甜，蘸料是精髓，吃完全身舒服不燥热。', 3],
  [6, 2, 'jjn_foodie01', 5, '厚切牛舌蘸玫瑰盐一绝，精酿选择超多，聚会好地方。', 5],
  [8, 3, 'jjn_cat2026', 4, '汉堡肉饼多汁，肋排脱骨，看球氛围满分！', 6],
  [10, 4, 'jjn_dashu', 5, '抹茶千层层次分明，微苦不腻，榻榻米卡座很舒服。', 0],
  [4, 2, 'jjn_foodie01', 4, '回转寿司新鲜，性价比高，带孩子来很合适。', 3],
  [13, 5, 'jjn_tangtang', 4, '炸串拌白糖打开新世界，石锅拌饭锅巴香，深夜快乐源泉。', 1]
];
for (const [shopId, userId, uname, rating, content, daysAgo] of cmts) {
  const d = new Date(now - daysAgo * 86400000);
  commentStmt.run(shopId, userId, uname, rating, content, d.toISOString().slice(0, 19).replace('T', ' '));
}

// ---------- 收藏 ----------
const favStmt = db.prepare('INSERT INTO jjn_favorites (user_id, shop_id) VALUES (?,?)');
favStmt.run(2, 1); favStmt.run(2, 3); favStmt.run(2, 9);
favStmt.run(3, 5); favStmt.run(3, 11);
favStmt.run(4, 7); favStmt.run(5, 7); favStmt.run(5, 1);

console.log('数据库初始化完成：', DB_PATH);
console.log('管理员账号：jjn_admin / admin123');
db.close();
