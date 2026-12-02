-- 觅食点评 数据库导出（SQLite）
-- 作者：冀佳宁 学号：24002120625 时间：2026-12
-- 用法：sqlite3 新库.db < 本文件，即可重建数据库并导入全部测试数据

PRAGMA foreign_keys = ON;
BEGIN TRANSACTION;
CREATE TABLE jjn_categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  sort INTEGER DEFAULT 0
);
CREATE TABLE jjn_comments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  shop_id INTEGER NOT NULL,
  user_id INTEGER,
  username TEXT NOT NULL,
  rating INTEGER DEFAULT 5,
  content TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now','localtime'))
);
CREATE TABLE jjn_favorites (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  shop_id INTEGER NOT NULL,
  created_at TEXT DEFAULT (datetime('now','localtime'))
);
CREATE TABLE jjn_shops (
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
CREATE TABLE jjn_users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  nickname TEXT DEFAULT '',
  phone TEXT DEFAULT '',
  role TEXT DEFAULT 'user',
  created_at TEXT DEFAULT (datetime('now','localtime'))
);

-- 表 jjn_categories（6 条测试数据）
INSERT INTO jjn_categories (id, name, sort) VALUES (1, '火锅', 0);
INSERT INTO jjn_categories (id, name, sort) VALUES (2, '日料', 1);
INSERT INTO jjn_categories (id, name, sort) VALUES (3, '烧烤', 2);
INSERT INTO jjn_categories (id, name, sort) VALUES (4, '西餐', 3);
INSERT INTO jjn_categories (id, name, sort) VALUES (5, '甜品饮品', 4);
INSERT INTO jjn_categories (id, name, sort) VALUES (6, '小吃快餐', 5);

-- 表 jjn_shops（13 条测试数据）
INSERT INTO jjn_shops (id, category_id, name, cover, pics, rating, avg_price, area, address, phone, hours, tags, intro, sales, fav_count, created_at) VALUES (1, 1, '老码头火锅（中山广场店）', 'images/jjn_food1.svg', '["images/jjn_food1.svg","images/jjn_food2.svg","images/jjn_food3.svg"]', 4.8, 98, '中山区', '中山区中山广场安稳巷15号', '0411-82801234', '10:30-22:30', '["牛油锅底","鲜毛肚","深夜营业"]', '老码头火锅主打地道川渝风味，牛油锅底选用汉源花椒与石柱红辣椒慢火熬制 6 小时，麻辣鲜香。招牌鲜毛肚每日现进现切，七上八下 15 秒即可入口，脆嫩弹牙。店内为复古码头风格装修，适合朋友聚餐与家庭聚会。', 2314, 312, '2026-11-29 07:56:52');
INSERT INTO jjn_shops (id, category_id, name, cover, pics, rating, avg_price, area, address, phone, hours, tags, intro, sales, fav_count, created_at) VALUES (2, 1, '捞小妹椰子鸡火锅', 'images/jjn_food2.svg', '["images/jjn_food2.svg","images/jjn_food5.svg"]', 4.6, 76, '沙河口区', '沙河口区西安路90号罗斯福4楼', '0411-84562345', '11:00-21:30', '["椰子鸡","清甜锅底","养生"]', '三个椰子一只鸡的海南吃法，文昌鸡肉质紧实，椰子水锅底清甜回甘，配竹荪和马蹄更鲜。蘸料用小青桔+沙姜+生抽，解腻提鲜。环境清新，是清淡火锅的首选。', 1587, 201, '2026-11-20 07:56:52');
INSERT INTO jjn_shops (id, category_id, name, cover, pics, rating, avg_price, area, address, phone, hours, tags, intro, sales, fav_count, created_at) VALUES (3, 2, '鮨一日本料理（南山路店）', 'images/jjn_food3.svg', '["images/jjn_food3.svg","images/jjn_food4.svg"]', 4.9, 268, '中山区', '中山区南山路129号', '0411-82345678', '11:30-14:00, 17:00-21:30', '["omakase","鲜活海胆","板前料理"]', '主理人师从东京筑地师傅二十年，坚持每日空运食材。午间定食高性价比，晚间 omakase 十二道贯旨寿司层层递进。现开海胆、大腹金枪鱼入口即化，是大连日料天花板之一。', 876, 456, '2026-11-11 07:56:52');
INSERT INTO jjn_shops (id, category_id, name, cover, pics, rating, avg_price, area, address, phone, hours, tags, intro, sales, fav_count, created_at) VALUES (4, 2, '元气寿司工厂（和平广场店）', 'images/jjn_food4.svg', '["images/jjn_food4.svg","images/jjn_food6.svg"]', 4.4, 65, '沙河口区', '沙河口区中山路427号和平广场3楼', '0411-84334567', '10:00-21:30', '["回转寿司","高性价比","亲子友好"]', '回转传送带上百种寿司随心取，三文鱼腩、炙烤蟹棒、玉子烧都是招牌。单品 6 元起，人均 65 元吃到扶墙出。适合学生党与带娃家庭。', 1902, 154, '2026-11-02 07:56:52');
INSERT INTO jjn_shops (id, category_id, name, cover, pics, rating, avg_price, area, address, phone, hours, tags, intro, sales, fav_count, created_at) VALUES (5, 3, '老大连海鲜烧烤（星海店）', 'images/jjn_food5.svg', '["images/jjn_food5.svg","images/jjn_food1.svg"]', 4.7, 88, '沙河口区', '沙河口区滨河街12号（星海公园东门）', '0411-84677890', '16:00-02:00', '["海鲜烧烤","碳烤生蚝","啤酒搭档"]', '大连人自己的烧烤，海鲜是绝对主角：碳烤生蚝肥美多汁，烤大虾外壳酥脆，锡纸烤扇贝蒜香浓郁。配一扎原浆啤酒，就是夏天的味道。营业到凌晨两点，夜宵圣地。', 2567, 389, '2026-10-24 07:56:52');
INSERT INTO jjn_shops (id, category_id, name, cover, pics, rating, avg_price, area, address, phone, hours, tags, intro, sales, fav_count, created_at) VALUES (6, 3, '炭火研究所·烤肉酒场', 'images/jjn_food6.svg', '["images/jjn_food6.svg","images/jjn_food2.svg"]', 4.5, 95, '甘井子区', '甘井子区亿合城购物中心5楼', '0411-86511234', '11:00-23:00', '["厚切牛舌","果木炭火","精酿啤酒"]', '果木炭火现烤，厚切牛舌5毫米厚却不柴，蘸玫瑰盐最提香。牛五花、横膈膜、厚切猪颈肉盲点不踩雷。工业风装修，精酿啤酒墙有 20 多款可选。', 1320, 178, '2026-10-15 07:56:52');
INSERT INTO jjn_shops (id, category_id, name, cover, pics, rating, avg_price, area, address, phone, hours, tags, intro, sales, fav_count, created_at) VALUES (7, 4, '蓝海之云海景西餐厅', 'images/jjn_food7.svg', '["images/jjn_food7.svg","images/jjn_food8.svg"]', 4.8, 188, '中山区', '中山区人民路15号26层', '0411-82564321', '11:00-22:00', '["海景落地窗","约会圣地","战斧牛排"]', '26 层高空海景，落地窗正对大连湾，日落时分最抢手。战斧牛排果木香浓郁，惠灵顿酥皮松脆。服务贴心，纪念日还会赠送定制甜品，约会首选。', 654, 512, '2026-10-06 07:56:52');
INSERT INTO jjn_shops (id, category_id, name, cover, pics, rating, avg_price, area, address, phone, hours, tags, intro, sales, fav_count, created_at) VALUES (8, 4, '布鲁克林美式餐吧', 'images/jjn_food8.svg', '["images/jjn_food8.svg","images/jjn_food7.svg"]', 4.3, 78, '高新园区', '高新园区万达广场金街A区22号', '0411-84755678', '11:00-24:00', '["手工汉堡","美式烤肋排","看球酒吧"]', '10 汉堡胚每日现烤，牛肉饼现煎锁汁，芝士瀑布拉丝。美式烤肋排低温慢煮 8 小时再上火猛烤，脱骨即食。大屏幕直播球赛，氛围拉满。', 1108, 132, '2026-09-27 07:56:52');
INSERT INTO jjn_shops (id, category_id, name, cover, pics, rating, avg_price, area, address, phone, hours, tags, intro, sales, fav_count, created_at) VALUES (9, 5, '芋见手作（青泥洼桥店）', 'images/jjn_food9.svg', '["images/jjn_food9.svg","images/jjn_food10.svg"]', 4.7, 25, '中山区', '中山区青泥洼桥大商步行街东巷', '0411-83662345', '10:00-22:00', '["手作芋泥","鲜奶麻薯","低糖选项"]', '每天现蒸现捣的芋泥，绵密不甜腻。招牌芋泥厚奶用鲜奶打底，配上 QQ 弹弹的鲜奶麻薯。全系列可选三分糖，怕胖星人也无负担。', 3456, 267, '2026-09-18 07:56:52');
INSERT INTO jjn_shops (id, category_id, name, cover, pics, rating, avg_price, area, address, phone, hours, tags, intro, sales, fav_count, created_at) VALUES (10, 5, '六瓣花日式甜品屋', 'images/jjn_food10.svg', '["images/jjn_food10.svg","images/jjn_food9.svg"]', 4.6, 42, '西岗区', '西岗区恒隆广场4楼401', '0411-83703456', '10:00-21:30', '["抹茶千层","日式和风","下午茶"]', '宇治抹茶直采，千层皮薄如纸共十八层。白玉丸子配现打抹茶奶油，微苦回甘。店内有榻榻米卡座，适合闺蜜下午茶。', 1876, 223, '2026-09-09 07:56:52');
INSERT INTO jjn_shops (id, category_id, name, cover, pics, rating, avg_price, area, address, phone, hours, tags, intro, sales, fav_count, created_at) VALUES (11, 6, '壹中面馆·大连焖子面', 'images/jjn_food11.svg', '["images/jjn_food11.svg","images/jjn_food12.svg"]', 4.5, 22, '中山区', '中山区天津街301号', '0411-82234567', '07:00-20:30', '["大连焖子","创新面馆","本地特色"]', '把大连人从小吃到大的焖子装进面碗：焦香焖子+芝麻酱+蒜汁浇在手工面上，一口下去满是小时候的味道。再加一勺辣油，本地人直呼地道。', 4210, 356, '2026-08-31 07:56:52');
INSERT INTO jjn_shops (id, category_id, name, cover, pics, rating, avg_price, area, address, phone, hours, tags, intro, sales, fav_count, created_at) VALUES (12, 6, '阿强肠粉王', 'images/jjn_food12.svg', '["images/jjn_food12.svg","images/jjn_food11.svg"]', 4.4, 18, '沙河口区', '沙河口区黄河路977号', '0411-84445678', '06:30-19:00', '["现拉肠粉"," Brunch ","平价早餐"]', '米浆每日现磨，肠粉现点现拉，90 秒出餐。鲜虾肠粉虾仁弹牙，豉油清甜。人均 18 元吃饱，是附近上班族的秘密早餐基地。', 5123, 189, '2026-08-22 07:56:52');
INSERT INTO jjn_shops (id, category_id, name, cover, pics, rating, avg_price, area, address, phone, hours, tags, intro, sales, fav_count, created_at) VALUES (13, 6, ' gastropub 深夜食堂·炸串拌饭', 'images/jjn_food1.svg', '["images/jjn_food1.svg","images/jjn_food5.svg"]', 4.2, 32, '甘井子区', '甘井子区山东路87号', '0411-86552345', '17:00-01:00', '["炸串","拌饭","深夜食堂"]', '白糖拌炸串是灵魂吃法，甜辣交织。牛肉拌饭用石锅现焖，锅巴焦香。深夜营业到凌晨一点，下班后的治愈食堂。', 2890, 145, '2026-08-13 07:56:52');

-- 表 jjn_users（5 条测试数据）
INSERT INTO jjn_users (id, username, password, nickname, phone, role, created_at) VALUES (1, 'jjn_admin', '02dc3c09d9a7591a9cecefac7d7018cd6f779a16cae6aa6367c60207cf0411a7', '管理员', '13800000001', 'admin', '2026-10-10 09:00:00');
INSERT INTO jjn_users (id, username, password, nickname, phone, role, created_at) VALUES (2, 'jjn_foodie01', '82479af3481f8828ade59d7759a8bfd600629a74160ee36f10d49ef36b807554', '干饭小能手', '13800000002', 'user', '2026-10-15 12:30:00');
INSERT INTO jjn_users (id, username, password, nickname, phone, role, created_at) VALUES (3, 'jjn_cat2026', '82479af3481f8828ade59d7759a8bfd600629a74160ee36f10d49ef36b807554', '喵呜爱吃饭', '13800000003', 'user', '2026-11-01 18:20:00');
INSERT INTO jjn_users (id, username, password, nickname, phone, role, created_at) VALUES (4, 'jjn_dashu', '82479af3481f8828ade59d7759a8bfd600629a74160ee36f10d49ef36b807554', '大叔不吃香菜', '13800000004', 'user', '2026-11-20 08:15:00');
INSERT INTO jjn_users (id, username, password, nickname, phone, role, created_at) VALUES (5, 'jjn_tangtang', '82479af3481f8828ade59d7759a8bfd600629a74160ee36f10d49ef36b807554', '甜甜圈本圈', '13800000005', 'user', '2026-12-01 20:40:00');

-- 表 jjn_comments（18 条测试数据）
INSERT INTO jjn_comments (id, shop_id, user_id, username, rating, content, created_at) VALUES (1, 1, 2, 'jjn_foodie01', 5, '毛肚真的绝！锅底麻辣够劲，服务还主动送了冰粉，五星好评！', '2026-12-01 07:56:52');
INSERT INTO jjn_comments (id, shop_id, user_id, username, rating, content, created_at) VALUES (2, 1, 3, 'jjn_cat2026', 4, '环境很有码头风情，就是高峰期排队有点久，建议错峰。', '2026-11-30 07:56:52');
INSERT INTO jjn_comments (id, shop_id, user_id, username, rating, content, created_at) VALUES (3, 3, 2, 'jjn_foodie01', 5, '海胆现开，鲜到眉毛掉下来，omakase 值得！', '2026-12-01 07:56:52');
INSERT INTO jjn_comments (id, shop_id, user_id, username, rating, content, created_at) VALUES (4, 3, 4, 'jjn_dashu', 5, '板前体验一流，师傅会讲每贯寿司的来历，吃完学到很多。', '2026-11-28 07:56:52');
INSERT INTO jjn_comments (id, shop_id, user_id, username, rating, content, created_at) VALUES (5, 5, 3, 'jjn_cat2026', 5, '碳烤生蚝太肥了！配原浆啤酒，海边城市的快乐懂的都懂。', '2026-12-02 07:56:52');
INSERT INTO jjn_comments (id, shop_id, user_id, username, rating, content, created_at) VALUES (6, 5, 5, 'jjn_tangtang', 4, '烤大虾好评，扇贝蒜味略重，整体很棒，夜宵首选。', '2026-11-30 07:56:52');
INSERT INTO jjn_comments (id, shop_id, user_id, username, rating, content, created_at) VALUES (7, 7, 4, 'jjn_dashu', 5, '日落时分的海景无敌，牛排火候精准，求婚成功哈哈哈。', '2026-11-29 07:56:52');
INSERT INTO jjn_comments (id, shop_id, user_id, username, rating, content, created_at) VALUES (8, 7, 5, 'jjn_tangtang', 5, '惠灵顿牛排酥皮绝了，甜品也精致，约会必来。', '2026-11-27 07:56:52');
INSERT INTO jjn_comments (id, shop_id, user_id, username, rating, content, created_at) VALUES (9, 9, 2, 'jjn_foodie01', 5, '芋泥控狂喜！厚奶不齁甜，麻薯软糯，一周喝了三次。', '2026-12-02 07:56:52');
INSERT INTO jjn_comments (id, shop_id, user_id, username, rating, content, created_at) VALUES (10, 11, 3, 'jjn_cat2026', 4, '焖子面创意满分，芝麻酱浓郁，分量实在，就是中午人多。', '2026-12-01 07:56:52');
INSERT INTO jjn_comments (id, shop_id, user_id, username, rating, content, created_at) VALUES (11, 11, 5, 'jjn_tangtang', 5, '作为大连人表示这就是童年的味道，辣油必加！', '2026-11-28 07:56:52');
INSERT INTO jjn_comments (id, shop_id, user_id, username, rating, content, created_at) VALUES (12, 12, 4, 'jjn_dashu', 4, '肠粉皮很薄很滑，虾仁给得多，早餐好去处。', '2026-11-30 07:56:52');
INSERT INTO jjn_comments (id, shop_id, user_id, username, rating, content, created_at) VALUES (13, 2, 5, 'jjn_tangtang', 4, '椰子鸡清甜，蘸料是精髓，吃完全身舒服不燥热。', '2026-11-29 07:56:52');
INSERT INTO jjn_comments (id, shop_id, user_id, username, rating, content, created_at) VALUES (14, 6, 2, 'jjn_foodie01', 5, '厚切牛舌蘸玫瑰盐一绝，精酿选择超多，聚会好地方。', '2026-11-27 07:56:52');
INSERT INTO jjn_comments (id, shop_id, user_id, username, rating, content, created_at) VALUES (15, 8, 3, 'jjn_cat2026', 4, '汉堡肉饼多汁，肋排脱骨，看球氛围满分！', '2026-11-26 07:56:52');
INSERT INTO jjn_comments (id, shop_id, user_id, username, rating, content, created_at) VALUES (16, 10, 4, 'jjn_dashu', 5, '抹茶千层层次分明，微苦不腻，榻榻米卡座很舒服。', '2026-12-02 07:56:52');
INSERT INTO jjn_comments (id, shop_id, user_id, username, rating, content, created_at) VALUES (17, 4, 2, 'jjn_foodie01', 4, '回转寿司新鲜，性价比高，带孩子来很合适。', '2026-11-29 07:56:52');
INSERT INTO jjn_comments (id, shop_id, user_id, username, rating, content, created_at) VALUES (18, 13, 5, 'jjn_tangtang', 4, '炸串拌白糖打开新世界，石锅拌饭锅巴香，深夜快乐源泉。', '2026-12-01 07:56:52');

-- 表 jjn_favorites（8 条测试数据）
INSERT INTO jjn_favorites (id, user_id, shop_id, created_at) VALUES (1, 2, 1, '2026-12-02 15:56:53');
INSERT INTO jjn_favorites (id, user_id, shop_id, created_at) VALUES (2, 2, 3, '2026-12-02 15:56:53');
INSERT INTO jjn_favorites (id, user_id, shop_id, created_at) VALUES (3, 2, 9, '2026-12-02 15:56:53');
INSERT INTO jjn_favorites (id, user_id, shop_id, created_at) VALUES (4, 3, 5, '2026-12-02 15:56:53');
INSERT INTO jjn_favorites (id, user_id, shop_id, created_at) VALUES (5, 3, 11, '2026-12-02 15:56:53');
INSERT INTO jjn_favorites (id, user_id, shop_id, created_at) VALUES (6, 4, 7, '2026-12-02 15:56:53');
INSERT INTO jjn_favorites (id, user_id, shop_id, created_at) VALUES (7, 5, 7, '2026-12-02 15:56:53');
INSERT INTO jjn_favorites (id, user_id, shop_id, created_at) VALUES (8, 5, 1, '2026-12-02 15:56:53');

COMMIT;
