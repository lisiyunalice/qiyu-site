/**
 * 奇鱼每日小卖部 · 完整商品图鉴 (100 食物 + 50 饮料 + 20 特别商品 = 170 件)
 * 每件商品均有专属手绘风 SVG 造型、价格、营养属性与奇鱼专属试吃反应台词
 */
(function (global) {
  // Compact tuple builder: [id, name, price, hunger, happy, like, shape, c1, c2, c3, line]
  const RAW_FOODS = [
    // 一、海鲜与日料 (1-18)
    ['f01', '厚切三文鱼刺身', 38, 28, 22, 'fav', 'sushi', '#FF7E5F', '#FFFDF8', '#FFB399', '哇！入口即化的厚切三文鱼，本鱼两眼放光！'],
    ['f02', '焦糖炙烤鹅肝寿司', 45, 26, 25, 'fav', 'sushi', '#C88D55', '#FFFDF8', '#5C3A21', '焦糖脆壳配鹅肝，幸福到触手都在摇摆～'],
    ['f03', '海胆军舰卷', 48, 25, 26, 'fav', 'maki', '#F4A236', '#1F2421', '#FFFDF8', '大海的奶油！鲜甜到奇鱼想转三圈！'],
    ['f04', '金枪鱼大腹握寿司', 46, 27, 24, 'fav', 'sushi', '#E85D75', '#FFFDF8', '#FFD6DE', '顶级大腹入口化开，今天也是贵族小鱿鱼！'],
    ['f05', '牛油果鳗鱼卷', 34, 24, 18, 'fav', 'maki', '#74C655', '#1F2421', '#8D4925', '鳗鱼酱香配牛油果，一口一个停不下来！'],
    ['f06', '明太子玉子烧', 26, 20, 16, 'ok', 'eggroll', '#FFD43B', '#FF8787', '#E6A800', '嫩呼呼的厚蛋烧，咬下去还会爆汁～'],
    ['f07', '爆浆章鱼小丸子', 28, 22, 17, 'ok', 'takoyaki', '#C97B3A', '#5C2C16', '#74C655', '等等……吃章鱼小丸子会不会有点同族相残？算了真香！'],
    ['f08', '酥脆天妇罗大虾', 36, 25, 20, 'fav', 'shrimp', '#F4B942', '#E85D4A', '#FFE8A3', '咔嚓一声外酥里嫩，大虾尾巴都想嚼掉！'],
    ['f09', '蒲烧鳗鱼盖饭', 44, 34, 22, 'fav', 'bowl', '#8B4513', '#FFFDF8', '#D92626', '油亮亮的鳗鱼淋上酱汁，干饭魂彻底觉醒！'],
    ['f10', '豚骨叉烧拉面', 38, 32, 19, 'ok', 'noodle', '#F5DFB0', '#C96A4B', '#2B303A', '吸溜吸溜～浓醇豚骨汤喝得一滴不剩！'],
    ['f11', '日式炸猪排咖喱饭', 36, 34, 18, 'ok', 'bowl', '#C97A2B', '#FFFDF8', '#8F4E14', '酥脆猪排裹满浓郁咖喱，饱腹感直接拉满！'],
    ['f12', '梅子三角饭团', 20, 18, 12, 'ok', 'onigiri', '#FFFDF8', '#1F2421', '#E64980', '酸甜紫苏梅子藏在海苔饭团里，清爽开胃～'],
    ['f13', '蟹柳滑蛋丼', 30, 26, 15, 'ok', 'bowl', '#FFE066', '#FF6B6B', '#2B303A', '金黄滑蛋盖在米饭上，温柔又治愈！'],
    ['f14', '烤秋刀鱼', 32, 26, 17, 'fav', 'fish', '#6C8EAD', '#D8E2DC', '#FFE066', '滴两滴柠檬汁，秋天的炭火香气扑鼻而来！'],
    ['f15', '黄油蒜蓉烤扇贝', 40, 24, 22, 'fav', 'shell', '#F4C983', '#FFF3B0', '#74C655', '蒜香黄油滋滋作响……干贝快捂住眼睛别看！'],
    ['f16', '香辣蒜蓉小龙虾', 46, 28, 24, 'fav', 'shrimp', '#D92626', '#FF8787', '#FFD43B', '戴上手套炫小龙虾，夜宵快乐天花板！'],
    ['f17', '葱姜炒花蛤', 34, 24, 18, 'ok', 'shell', '#D9A066', '#52B788', '#8D5524', '鲜美带点微辣，一口一个根本停不下来！'],
    ['f18', '芝士焗帝王蟹腿', 58, 32, 30, 'fav', 'shrimp', '#E63946', '#FFE066', '#FFFDF8', '哇塞豪华大餐！！芝士拉丝能拉一米长！'],

    // 二、甜品与烘焙 (19-40)
    ['f19', '草莓奶油大福', 30, 18, 24, 'fav', 'mochi', '#FFF5F7', '#E63946', '#52B788', '糯叽叽外皮裹着整颗甜草莓，本鱼最爱！'],
    ['f20', '海盐芝士千层蛋糕', 38, 22, 26, 'fav', 'cake', '#FFF3D1', '#F4A261', '#E76F51', '咸甜交织层层顺滑，心情瞬间晴朗！'],
    ['f21', '意式提拉米苏', 36, 20, 24, 'fav', 'cake', '#6F4E37', '#FFFDF8', '#C48F5C', '微苦可可粉配马斯卡彭奶油，浪漫满分！'],
    ['f22', '宇治抹茶铜锣烧', 26, 20, 18, 'ok', 'pancake', '#C67D3B', '#52B788', '#8F4E14', '松软饼皮夹着微苦抹茶红豆馅，越嚼越香！'],
    ['f23', '法式焦糖烤布蕾', 34, 18, 24, 'fav', 'pudding', '#FFE8A3', '#B85D19', '#FFFDF8', '用小勺敲碎脆焦糖的那一瞬间太解压啦！'],
    ['f24', '树莓马卡龙', 28, 12, 22, 'fav', 'macaron', '#FF85A1', '#FFF0F3', '#E63946', '酥脆少女心小圆饼，甜进奇鱼心里去～'],
    ['f25', '开心果巴斯克蛋糕', 40, 24, 26, 'fav', 'cake', '#95D5B2', '#5C3A21', '#D8F3DC', '流心开心果芝士香气浓郁到犯规！'],
    ['f26', '黄油可颂面包', 24, 22, 16, 'ok', 'croissant', '#E09F3E', '#F4C97A', '#9E5A14', '层层酥脆掉渣，满嘴都是法国黄油香！'],
    ['f27', '肉松海苔小贝', 26, 20, 20, 'fav', 'mochi', '#E6A85C', '#2B4C3B', '#FFF5E1', '沙拉酱爆浆配脆海苔肉松，一口满足！'],
    ['f28', '焦糖肉桂卷', 28, 22, 18, 'ok', 'roll', '#B86B35', '#FFFDF8', '#7A3E18', '暖烘烘的肉桂糖霜，秋冬治愈神器！'],
    ['f29', '比利时华夫饼', 30, 24, 19, 'ok', 'waffle', '#E8A849', '#FFFDF8', '#E63946', '格子缝里盛满枫糖和奶油，香甜酥脆！'],
    ['f30', '草莓糖霜甜甜圈', 24, 18, 20, 'fav', 'donut', '#FF8FA3', '#E0A458', '#FFE066', '套在触手上转两圈再一口吃掉～'],
    ['f31', '舒芙蕾厚松饼', 34, 20, 24, 'fav', 'pancake', '#FFE599', '#FFFDF8', '#D9822B', 'duangduang 摇晃的空气感松饼，像吃云朵！'],
    ['f32', '黑森林樱桃蛋糕', 36, 22, 22, 'ok', 'cake', '#4A2C2A', '#FFFDF8', '#C9184A', '浓郁黑巧克力和微醺樱桃，成熟大人味！'],
    ['f33', '流心咸蛋黄月饼', 32, 24, 20, 'fav', 'mochi', '#D9822B', '#FFD43B', '#9E5A14', '切开金黄流沙缓缓流出来，太绝了！'],
    ['f34', '芒果班戟', 30, 18, 22, 'fav', 'mochi', '#FFD43B', '#FFFDF8', '#F48C06', '大块鲜芒果裹在冰凉奶油里，清爽不腻！'],
    ['f35', '红丝绒纸杯蛋糕', 28, 16, 20, 'ok', 'cupcake', '#C9184A', '#FFFDF8', '#FF8FA3', '顶上奶油裱花像一朵小云彩～'],
    ['f36', '海盐奥利奥雪媚娘', 28, 18, 22, 'fav', 'mochi', '#FFFDF8', '#2B2D42', '#74C0FC', '冰冰凉凉奥利奥碎配咸奶油，绝配！'],
    ['f37', '桂花酒酿小圆子', 26, 20, 18, 'ok', 'bowl', '#FFF3D1', '#FFD43B', '#E8C547', '淡淡桂花香甜软糯，暖胃又舒服～'],
    ['f38', '焦糖布丁塔', 30, 18, 21, 'ok', 'pudding', '#F4A261', '#FFE8A3', '#8D4925', '酥脆挞皮配嫩滑布丁，一口一个！'],
    ['f39', '双球香草草莓冰淇淋', 26, 14, 24, 'fav', 'icecream', '#FF8FA3', '#FFFDF8', '#E09F3E', '冰得头顶冒凉气，但还是忍不住大口舔！'],
    ['f40', '宇治抹茶圣代', 34, 16, 25, 'fav', 'icecream', '#52B788', '#FFFDF8', '#C97A2B', '抹茶冰淇淋配白玉丸子和红豆，超豪华！'],

    // 三、中华美食与点心 (41-62)
    ['f41', '水晶虾饺皇', 34, 24, 22, 'fav', 'dumpling', '#FFF5EB', '#FF8787', '#E6D5C3', '晶莹剔透的外皮包着弹牙大虾仁！'],
    ['f42', '蟹粉小笼包', 38, 26, 24, 'fav', 'dumpling', '#FFF8EC', '#F4A236', '#D9C2A3', '先开窗后喝汤，鲜美到奇鱼眯起眼睛！'],
    ['f43', '脆底生煎包', 28, 26, 19, 'ok', 'dumpling', '#F4C983', '#1D1A17', '#52B788', '底部煎得金黄焦脆，撒满芝麻葱花！'],
    ['f44', '广式叉烧包', 24, 24, 16, 'ok', 'mochi', '#FFFDF8', '#B83B28', '#E9E2D6', '松软开花大包子，里面蜜汁叉烧甜甜的！'],
    ['f45', '红油抄手', 28, 26, 18, 'ok', 'bowl', '#D92626', '#FFF5E1', '#52B788', '麻辣鲜香滑溜溜，吃完微微冒汗超爽！'],
    ['f46', '老北京糖葫芦', 22, 14, 20, 'fav', 'skewer', '#D92626', '#FFF3B0', '#8D5524', '咔嚓咬碎冰糖壳，酸酸甜甜童年味道！'],
    ['f47', '北京烤鸭卷饼', 44, 30, 26, 'fav', 'roll', '#C96A2B', '#FFFDF8', '#52B788', '脆鸭皮蘸白糖卷进薄饼，顶级享受！'],
    ['f48', '重庆九宫格火锅', 52, 36, 25, 'spicy', 'bowl', '#C92A2A', '#FF8787', '#FFD43B', '咕嘟咕嘟毛肚鸭肠涮起来，辣得好过瘾！'],
    ['f49', '潮汕手打牛肉丸汤', 36, 28, 20, 'fav', 'bowl', '#A67C52', '#FFF3D1', '#52B788', '牛肉丸 Q 弹到能当乒乓球打！'],
    ['f50', '扬州蛋炒饭', 26, 28, 16, 'ok', 'bowl', '#FFE066', '#FF8787', '#52B788', '粒粒分明金包银，朴实无华的美味！'],
    ['f51', '东坡红烧肉', 42, 32, 22, 'fav', 'steak', '#8F341E', '#D97B48', '#52B788', '肥而不腻入口即化，配米饭能吃三碗！'],
    ['f52', '糖醋排骨', 38, 28, 21, 'fav', 'steak', '#B83B28', '#F4A261', '#FFFDF8', '酸甜焦香裹满白芝麻，啃得超干净！'],
    ['f53', '麻婆豆腐', 28, 26, 16, 'spicy', 'bowl', '#D92626', '#FFFDF8', '#52B788', '麻辣烫嫩！呼哈呼哈但停不下来！'],
    ['f54', '西红柿炒鸡蛋', 22, 24, 15, 'ok', 'bowl', '#E63946', '#FFD43B', '#52B788', '国民家常菜，酸甜暖心怎么吃都吃不腻！'],
    ['f55', '葱油拌面', 24, 26, 17, 'ok', 'noodle', '#B87A40', '#2B9348', '#FFFDF8', '焦香小葱熬出的葱油裹满劲道面条！'],
    ['f56', '柳州螺蛳粉', 32, 30, 18, 'spicy', 'noodle', '#D93829', '#FFF3D1', '#52B788', '闻着上头吃着真香！！酸笋腐竹加满！'],
    ['f57', '西安肉夹馍', 26, 28, 18, 'ok', 'burger', '#E6B87A', '#8D4925', '#52B788', '酥脆白吉馍塞满腊汁肉，咬一口满嘴香！'],
    ['f58', '煎饼果子加双蛋', 24, 28, 17, 'ok', 'roll', '#E8B858', '#FFD43B', '#52B788', '薄脆咔嚓响，打工人早晨的灵魂燃料！'],
    ['f59', '手工韭菜鸡蛋饺子', 26, 26, 16, 'ok', 'dumpling', '#FFFDF8', '#52B788', '#D9C2A3', '蘸点香醋辣椒油，过年般的踏实感！'],
    ['f60', '拔丝地瓜', 28, 22, 19, 'fav', 'fries', '#F4A236', '#FFE8A3', '#C96A2B', '蘸一下冷水外壳脆脆的，糖丝拉得老长！'],
    ['f61', '糯米烧麦', 22, 22, 15, 'ok', 'dumpling', '#E8D5B7', '#8D5524', '#FFFDF8', '黑胡椒香菇糯米馅，软糯咸香！'],
    ['f62', '金丝枣泥糕', 24, 18, 17, 'ok', 'cake', '#8D4925', '#D9A066', '#FFF5E1', '细腻绵密的红枣香气，配茶刚刚好～'],

    // 四、西餐、汉堡与夜市炸物 (63-80)
    ['f63', '双层芝士和牛汉堡', 42, 34, 24, 'fav', 'burger', '#E09F3E', '#7A3E18', '#FFD43B', '汁水四溢的厚牛肉饼配融化切达芝士！'],
    ['f64', '黄金脆薯条', 22, 18, 16, 'ok', 'fries', '#FFD43B', '#D92626', '#F4A236', '刚出锅撒满细盐，一根接一根停不下来！'],
    ['f65', '蜂蜜芥末炸鸡块', 32, 26, 22, 'fav', 'steak', '#E09F3E', '#FFE066', '#B86B35', '外皮酥脆到掉渣，蘸蜂蜜芥末酱绝了！'],
    ['f66', '玛格丽特手工披萨', 38, 30, 21, 'fav', 'pizza', '#E63946', '#FFE066', '#52B788', '薄脆窑烤饼底配罗勒叶和拉丝马苏里拉！'],
    ['f67', '黑松露奶油意面', 44, 30, 23, 'fav', 'noodle', '#FFF3D1', '#3B342E', '#74C655', '高级黑松露香气扑面而来，优雅干饭！'],
    ['f68', '炭烤战斧牛排', 56, 38, 26, 'fav', 'steak', '#7A3520', '#C96A4B', '#52B788', '五分熟鲜嫩多汁，刀叉切下去太有仪式感！'],
    ['f69', '脆壳海鲜塔可', 32, 24, 18, 'ok', 'taco', '#F4C95D', '#E63946', '#52B788', '咔滋一声咬下玉米脆壳，清爽又丰富！'],
    ['f70', '芝士热狗棒', 26, 22, 19, 'fav', 'skewer', '#E09F3E', '#E63946', '#FFE066', '咬开里面全是拉丝芝士，夜市必买！'],
    ['f71', '奥尔良烤鸡翅', 30, 24, 20, 'fav', 'steak', '#C95A2B', '#F4A261', '#FFF3B0', '蜜汁微甜外焦里嫩，嗦骨头都香！'],
    ['f72', '蒜香法棍面包', 22, 20, 14, 'ok', 'croissant', '#D9A066', '#FFF3B0', '#52B788', '烤得咔嚓脆，满口蒜香黄油！'],
    ['f73', '黄金洋葱圈', 20, 16, 15, 'ok', 'donut', '#E09F3E', '#FFF3D1', '#C97A2B', '圆滚滚的炸洋葱圈，蘸番茄酱超好吃！'],
    ['f74', '烟熏三文鱼贝果', 34, 26, 20, 'fav', 'donut', '#D9A066', '#FF7E5F', '#FFFDF8', '厚厚奶油奶酪夹三文鱼，精致早午餐！'],
    ['f75', '班尼迪克水波蛋', 36, 24, 21, 'ok', 'pancake', '#FFE066', '#FFFDF8', '#E88D67', '戳破水波蛋流下金黄蛋液，太治愈了！'],
    ['f76', '西班牙海鲜烩饭', 46, 32, 23, 'fav', 'bowl', '#F4B942', '#E63946', '#52B788', '藏红花米饭吸满海鲜高汤，香气四溢！'],
    ['f77', '炭烤羊肉串', 28, 22, 20, 'fav', 'skewer', '#8D4925', '#D97B48', '#E63946', '滋滋冒油撒满孜然辣椒面，夜市之魂！'],
    ['f78', '芝士焗红薯', 26, 24, 21, 'fav', 'taco', '#F4A236', '#FFE8A3', '#8D4925', '香甜软糯红薯盖上焦香奶酪，冬天绝配！'],
    ['f79', '椒盐炸鱿鱼须', 32, 22, 10, 'weird', 'fries', '#E09F3E', '#FFF3D1', '#D92626', '喂！！你居然给奇鱼吃炸鱿鱼须？！本鱼震怒但闻着好香……'],
    ['f80', '爆米花焦糖桶', 24, 16, 19, 'fav', 'fries', '#FFE066', '#E63946', '#FFFDF8', '一边看电影一边咔嚓咔嚓炫焦糖爆米花！'],

    // 五、水果与健康轻食 (81-92)
    ['f81', '丹东红颜大草莓', 28, 14, 22, 'fav', 'berry', '#E63946', '#52B788', '#FFCCD5', '汁水饱满甜度爆表，草莓脑袋狂喜！'],
    ['f82', '阳光玫瑰青提', 34, 14, 22, 'fav', 'grape', '#80ED99', '#57CC99', '#38A3A5', '脆甜带玫瑰清香，一颗接一颗！'],
    ['f83', '冰镇甜西瓜角', 20, 16, 20, 'fav', 'melon', '#E63946', '#52B788', '#1D1A17', '咔嚓咬下最中间那一口冰西瓜，夏天来了！'],
    ['f84', '多汁水蜜桃', 26, 15, 21, 'fav', 'peach', '#FF9EAA', '#FFD6E0', '#52B788', '粉嫩嫩毛茸茸，咬一口桃汁溢出来！'],
    ['f85', '金枕头榴莲果肉', 48, 26, 24, 'fav', 'durian', '#FFE066', '#FFF3B0', '#C99700', '像冰淇淋一样绵密香甜，奇鱼居然是榴莲控！'],
    ['f86', '台农大芒果', 26, 16, 19, 'fav', 'peach', '#FFB703', '#FB8500', '#52B788', '金黄果肉香甜浓郁，满嘴热带阳光！'],
    ['f87', '牛油果鸡胸沙拉', 30, 22, 12, 'ok', 'bowl', '#74C655', '#E9C46A', '#E63946', '清爽无负担，今天是自律健康小鱿鱼！'],
    ['f88', '蜂蜜烤南瓜块', 24, 20, 16, 'ok', 'citrus', '#F48C06', '#FFD166', '#9D4EDD', '粉糯微甜带着焦糖边，好吃又养生！'],
    ['f89', '蓝莓酸奶奇亚籽碗', 30, 20, 18, 'ok', 'bowl', '#FFFDF8', '#5B6EE1', '#FF8FA3', '紫色蓝莓配浓稠希腊酸奶，颜值超高！'],
    ['f90', '脆甜红富士苹果', 16, 14, 13, 'ok', 'peach', '#E63946', '#FFE5EC', '#52B788', '咔嚓一声超清脆，每天一苹果！'],
    ['f91', '新疆阿克苏哈密瓜', 26, 16, 19, 'fav', 'melon', '#FF9F1C', '#74C655', '#FFF3B0', '甜到心坎里的脆瓜，冰一下更绝！'],
    ['f92', '红心火龙果切盘', 24, 15, 16, 'ok', 'citrus', '#D90429', '#FFFDF8', '#1D1A17', '吃完奇鱼嘴巴都染成玫红色啦哈哈哈！'],

    // 六、奇葩搞怪 & 彩蛋美食 (93-100)
    ['f93', '整颗超酸青柠', 15, 8, 6, 'sour', 'citrus', '#74C655', '#D8F3DC', '#40916C', '嘶——！！酸到奇鱼五官全部皱成一团了啦！'],
    ['f94', '魔鬼爆辣火鸡面', 28, 26, 9, 'spicy', 'noodle', '#B81D24', '#FF6B6B', '#1D1A17', '呼哈呼哈！！好辣！！奇鱼头顶要冒烟喷火啦！'],
    ['f95', '生啃绿苦瓜片', 14, 10, 4, 'sour', 'citrus', '#40916C', '#B7E4C7', '#2D6A4F', '苦苦苦！！虽然清热降火但奇鱼表情管理彻底失控！'],
    ['f96', '一整勺芥末酱', 16, 6, 5, 'spicy', 'mochi', '#95D5B2', '#52B788', '#D8F3DC', '呛到天灵盖飞起来啦！！眼泪哗哗流！'],
    ['f97', '仰望星空鱼头派', 36, 22, 11, 'weird', 'stargazy', '#E0A458', '#6C8EAD', '#FFF3D1', '这些鱼头怎么都在盯着本鱼看……有点震撼！'],
    ['f98', '跳跳糖巧克力', 22, 12, 20, 'fav', 'macaron', '#5C3A21', '#FF6B8B', '#FFD43B', '噼里啪啦在嘴里放烟花！好好玩！'],
    ['f99', '香菜冰淇淋', 24, 12, 10, 'weird', 'icecream', '#52B788', '#D8F3DC', '#E09F3E', '香菜党狂喜还是香菜黑崩溃？奇鱼陷入了沉思……'],
    ['f100', 'Table for Six 秘制好运饼干', 40, 20, 30, 'fav', 'croissant', '#F4C97A', '#E25A2B', '#FFFDF8', '掰开里面有纸条：「今天的好运正朝你奔来！」'],
  ];

  const RAW_DRINKS = [
    // 一、奶茶与果茶 (1-18)
    ['d01', '黑糖珍珠鲜奶茶', 32, 14, 24, 'fav', 'boba', '#C68B59', '#3B2314', '#FFFDF8', '咕噜咕噜，黑糖珍珠 Q 弹到飞起！'],
    ['d02', '杨枝甘露冰沙', 34, 16, 24, 'fav', 'boba', '#FFB703', '#FF6B6B', '#FFFDF8', '芒果西柚西米露一口吸上来，超满足！'],
    ['d03', '芝士多肉葡萄', 36, 14, 25, 'fav', 'boba', '#9D4EDD', '#FFFDF8', '#5A189A', '厚厚咸芝士奶盖配满杯脆葡萄果肉！'],
    ['d04', '白桃乌龙奶盖茶', 30, 12, 21, 'fav', 'boba', '#FFB3C1', '#FFFDF8', '#E88D67', '清甜桃香混着乌龙茶韵，温柔又清爽！'],
    ['d05', '手打暴打柠檬茶', 24, 8, 18, 'sour', 'tallcup', '#80ED99', '#FFE066', '#40916C', '香水柠檬香气爆棚，酸爽提神醒脑！'],
    ['d06', '芋泥波波奶茶', 32, 18, 23, 'fav', 'boba', '#C77DFF', '#E0AAFF', '#5A189A', '绵密芋泥挂壁，喝完半杯就饱啦！'],
    ['d07', '宇治抹茶红豆拿铁', 32, 14, 20, 'ok', 'boba', '#52B788', '#FFFDF8', '#7A3520', '抹茶清苦配软糯红豆，层次感拉满！'],
    ['d08', '满杯红柚绿茶', 26, 10, 19, 'ok', 'tallcup', '#FF758F', '#FFF3B0', '#E63946', '红柚果粒颗颗爆汁，解腻第一名！'],
    ['d09', '生打椰椰芒芒', 34, 14, 23, 'fav', 'boba', '#FFE066', '#FFFDF8', '#F48C06', '鲜椰乳配熟芒果，一口瞬移三亚海边！'],
    ['d10', '桂花酒酿奶茶', 30, 14, 20, 'ok', 'boba', '#F4D399', '#FFD43B', '#FFFDF8', '淡淡桂花米酒香，温柔又微醺～'],
    ['d11', '草莓麻薯波波冰', 36, 16, 26, 'fav', 'boba', '#FF8FA3', '#FFFDF8', '#E63946', '能嚼到软糯麻薯和鲜草莓果粒，太幸福！'],
    ['d12', '烧仙草满料奶茶', 30, 18, 19, 'ok', 'boba', '#A67C52', '#1D1A17', '#F4C983', '仙草、芋圆、花生、葡萄干半杯全是料！'],
    ['d13', '茉莉奶绿', 24, 10, 17, 'ok', 'boba', '#D8F3DC', '#FFFDF8', '#74C655', '清雅茉莉花香，喝起来毫无负担～'],
    ['d14', '烤布蕾啵啵奶茶', 36, 16, 24, 'fav', 'boba', '#D99B52', '#FFE8A3', '#5C3A21', '顶上烤出一层脆焦糖，香甜浓郁！'],
    ['d15', '百香果双响炮', 26, 12, 18, 'ok', 'boba', '#F4A236', '#1D1A17', '#FFFDF8', '珍珠配椰果，酸甜百香果百喝不腻！'],
    ['d16', '海盐芝士四季春', 28, 10, 19, 'ok', 'boba', '#C7E8AC', '#FFFDF8', '#74C655', '清冽茶底撞上咸香奶盖，一口惊艳！'],
    ['d17', '红糖姜母茶', 22, 10, 16, 'ok', 'mug', '#8D4925', '#FFF3D1', '#D97B48', '热乎乎喝下去，暖到触手尖尖！'],
    ['d18', '青苹果养乐多绿茶', 26, 10, 18, 'ok', 'tallcup', '#A9E34B', '#FFFDF8', '#52B788', '酸酸甜甜超清爽，下午茶续命水！'],

    // 二、精品咖啡 (19-30)
    ['d19', '冰美式续命水', 20, 6, 14, 'ok', 'tallcup', '#4A2C2A', '#D8C3A5', '#1D1A17', '一口冰美式，打工人奇鱼瞬间开机！'],
    ['d20', '生椰冰拿铁', 28, 12, 22, 'fav', 'tallcup', '#C68B59', '#FFFDF8', '#6F4E37', '椰香丝滑不苦涩，天天喝都不腻！'],
    ['d21', '焦糖玛奇朵', 30, 12, 21, 'fav', 'mug', '#D99B52', '#FFFDF8', '#6F4E37', '拉花上淋满焦糖网格，甜甜好心情！'],
    ['d22', '海盐太妃榛果拿铁', 32, 12, 22, 'fav', 'mug', '#B87A40', '#FFF3D1', '#5C3A21', '咸甜坚果奶香，秋冬最爱热咖啡！'],
    ['d23', '燕麦拿铁', 28, 12, 17, 'ok', 'mug', '#D9B99B', '#FFFDF8', '#8D5524', '谷物燕麦香气顺滑轻盈，健康好喝！'],
    ['d24', '橙 C 美式', 26, 8, 19, 'fav', 'tallcup', '#FF9F1C', '#4A2C2A', '#FFE066', '鲜橙汁遇上浓缩咖啡，清爽又提神！'],
    ['d25', '香草冰淇淋阿芙佳朵', 36, 14, 25, 'fav', 'mug', '#FFFDF8', '#4A2C2A', '#D9A066', '热浓缩浇在冰香草球上，冰火两重天！'],
    ['d26', '冷萃桂花咖啡', 30, 8, 19, 'ok', 'bottle', '#5C3A21', '#FFD43B', '#D9B99B', '玻璃瓶装冰凉冷萃，隐约带着桂花香！'],
    ['d27', '摩卡巧克力咖啡', 30, 14, 21, 'fav', 'mug', '#5C3A21', '#FFFDF8', '#8D4925', '巧克力酱配浓咖啡，丝滑双倍快乐！'],
    ['d28', '丝绒澳白 Flat White', 28, 10, 18, 'ok', 'mug', '#B8845A', '#FFFDF8', '#6F4E37', '绵密微奶泡，咖啡豆香气超纯正！'],
    ['d29', '手冲耶加雪菲', 34, 6, 19, 'ok', 'mug', '#7A4229', '#E6B87A', '#FFFDF8', '带着柑橘和茉莉尾调，品鉴大师奇鱼！'],
    ['d30', '薄荷巧克力冰拿铁', 32, 12, 20, 'fav', 'tallcup', '#63E6BE', '#4A2C2A', '#FFFDF8', '薄巧党一本满足，冰凉清爽！'],

    // 三、气泡水、特调与果汁 (31-44)
    ['d31', '白桃气泡水', 24, 8, 20, 'fav', 'soda', '#FFB3C1', '#FFF0F3', '#FF758F', '嘶嘶冒气泡，清爽到想在桌面转圈圈！'],
    ['d32', '海盐荔枝苏打', 26, 8, 21, 'fav', 'soda', '#74C0FC', '#E7F5FF', '#FFFDF8', '冰蓝色海盐荔枝，像喝下了一口大海！'],
    ['d33', '青提莫吉托（无酒精）', 28, 8, 20, 'fav', 'soda', '#80ED99', '#D8F3DC', '#40916C', '薄荷叶配青提碎冰，夏日微风吹过来～'],
    ['d34', '冰镇可乐加柠檬', 18, 8, 18, 'fav', 'soda', '#3B2314', '#FFE066', '#E63946', '咕嘟咕嘟快乐水！打个小小的气泡嗝～'],
    ['d35', '鲜榨西瓜汁', 22, 12, 19, 'fav', 'tallcup', '#FF595E', '#52B788', '#FFFDF8', '纯纯鲜榨冰西瓜汁，一秒降温！'],
    ['d36', '鲜榨甘蔗马蹄水', 24, 12, 18, 'ok', 'bottle', '#D8E2DC', '#FFE8A3', '#74C655', '清甜润喉，广东靓仔靓女最爱！'],
    ['d37', '西柚百香果气泡饮', 26, 8, 19, 'ok', 'soda', '#FF8787', '#FFD43B', '#FFFDF8', '酸酸甜甜满杯气泡，活力瞬间回满！'],
    ['d38', '蓝柑橘星空气泡饮', 32, 8, 24, 'fav', 'soda', '#4EA8DE', '#B197FC', '#FFFDF8', '蓝紫渐变像一杯流动的银河，舍不得喝！'],
    ['d39', '鲜榨胡萝卜橙汁', 22, 12, 14, 'ok', 'bottle', '#FF9F1C', '#FB8500', '#74C655', '满满维 C！奇鱼眼睛更亮晶晶啦！'],
    ['d40', '冰镇酸梅汤', 20, 10, 17, 'ok', 'bottle', '#6B2D38', '#C98A00', '#FFF3D1', '老式乌梅熬煮，酸甜解暑超顺口！'],
    ['d41', '接骨木花梨子气泡', 28, 8, 20, 'fav', 'soda', '#FFF3B0', '#E9ECEF', '#74C655', '优雅清甜的花果香，高级感拉满！'],
    ['d42', '凤梨椰子冰沙', 30, 14, 21, 'fav', 'boba', '#FFE066', '#FFFDF8', '#52B788', '热带海岛风情，戴上墨镜就能去度假！'],
    ['d43', '覆盆子玫瑰气泡水', 28, 8, 22, 'fav', 'soda', '#FF4D6D', '#FFCCD5', '#FFFDF8', '浪漫粉红气泡，空气都变甜了！'],
    ['d44', '雪梨罗汉果润喉茶', 22, 10, 15, 'ok', 'mug', '#F4D399', '#D9A066', '#FFFDF8', '喝完嗓子好舒服，奇鱼说话更清亮！'],

    // 四、牛奶热饮与奇葩饮品 (45-50)
    ['d45', '蜂蜜柚子热茶', 24, 10, 18, 'ok', 'mug', '#F4C430', '#FFF8DC', '#D97706', '酸酸甜甜暖呼呼，冬天喝完嗓子好舒服～'],
    ['d46', '棉花糖热可可', 30, 14, 24, 'fav', 'mug', '#6F4E37', '#FFFDF8', '#FFB3C1', '软绵绵棉花糖融化在热可可里，超幸福！'],
    ['d47', '草莓鲜奶昔', 28, 14, 23, 'fav', 'boba', '#FF9EAA', '#FFFDF8', '#E63946', '粉嫩浓稠草莓奶昔，喝完嘴边一圈白胡子！'],
    ['d48', '老北京豆汁儿', 16, 10, 4, 'weird', 'mug', '#A8B5A0', '#7D8C75', '#FFFDF8', '救命！！这是什么神秘发酵风味，奇鱼瞳孔地震！'],
    ['d49', '香菜柠檬苏打', 20, 8, 9, 'weird', 'soda', '#52B788', '#D8F3DC', '#FFE066', '绿色风暴来袭！喝完浑身散发大自然气息……'],
    ['d50', '奇鱼秘制海洋特调', 42, 16, 30, 'fav', 'soda', '#38BDF8', '#FFD43B', '#FF8FA3', '咕噜咕噜闪着海浪微光，喝完幸运值 UP！'],
  ];

  // =========================================================================
  // 20 种特别商品（每日约 65% 概率限量出现 1 件！含 8 款染色药水 + 4 款 Friends 团服 + 4 款典藏装扮 + 4 款玩法特效）
  // =========================================================================
  const SPECIAL_ITEMS = [
    // 8 款奇鱼身体染色药水 (拖给奇鱼即可换身色！)
    { id: 'sp01', kind: 'dye', name: '染色药水 · 草莓奶昔粉', desc: '给奇鱼染上粉嫩草莓奶昔色，随时可换回原色', price: 180, dye: ['#FF85A1', '#E0577B', '#FFB3C6'], c1: '#FF85A1', c2: '#FFD6E0' },
    { id: 'sp02', kind: 'dye', name: '染色药水 · 薄荷苏打绿', desc: '清爽薄荷汽水绿奇鱼，夏日降温神器', price: 180, dye: ['#4ECDC4', '#2EA69E', '#8CE6DF'], c1: '#4ECDC4', c2: '#C7F9F5' },
    { id: 'sp03', kind: 'dye', name: '染色药水 · 海盐冰蓝', desc: '像海风一样的柔和海盐天蓝色奇鱼', price: 180, dye: ['#4EA8DE', '#2E7EB5', '#8ECAE6'], c1: '#4EA8DE', c2: '#D8F0FF' },
    { id: 'sp04', kind: 'dye', name: '染色药水 · 芋泥波波紫', desc: '软萌香芋紫奇鱼，甜度超标', price: 180, dye: ['#9D7CE8', '#7753C9', '#C4AEFA'], c1: '#9D7CE8', c2: '#EDE4FF' },
    { id: 'sp05', kind: 'dye', name: '染色药水 · 奶油柠檬黄', desc: '元气奶黄小鱿鱼，像刚出炉的舒芙蕾', price: 180, dye: ['#F4B942', '#D4921A', '#FFD97D'], c1: '#F4B942', c2: '#FFF3C4' },
    { id: 'sp06', kind: 'dye', name: '染色药水 · 黑芝麻酷黑', desc: '深邃酷炫墨鱼黑，暗夜神秘范儿', price: 200, dye: ['#2E2C30', '#18161A', '#4F4C54'], c1: '#2E2C30', c2: '#B8B5BD' },
    { id: 'sp07', kind: 'dye', name: '染色药水 · 焦糖奶茶棕', desc: '暖呼呼焦糖烤奶色，秋冬温柔拉满', price: 180, dye: ['#C68B59', '#9E6637', '#E0AE82'], c1: '#C68B59', c2: '#F5DFC9' },
    { id: 'sp08', kind: 'dye', name: '染色药水 · 宇治抹茶绿', desc: '清香绵密的日式抹茶奶绿奇鱼，治愈系拉满', price: 180, dye: ['#74A57F', '#4E7D59', '#A8D0B0'], c1: '#74A57F', c2: '#D8F3DC' },

    // 4 款典藏华丽装扮（100% 商城/盲盒独占，绝不与成就任务重合！）
    { id: 'sp09', kind: 'outfit', shape: 'sp_jellyfish', name: '典藏 · 极光水母纱裙', desc: '半透明幻彩极光荷叶边纱裙，随动作轻柔摆动', price: 280, acc: 'astroRobe', c1: '#C4AEFA', c2: '#B8E8FF' },
    { id: 'sp10', kind: 'outfit', shape: 'sp_royalcape', name: '典藏 · 皇家丝绒披风', desc: '酒红天鹅绒配白貂毛领与金扣，尊贵感拉满', price: 280, acc: 'royalCape', c1: '#8C1428', c2: '#FFFDF8' },
    { id: 'sp11', kind: 'outfit', shape: 'sp_helmet', name: '典藏 · 宇航员透明头盔', desc: '透明高光玻璃太空头盔 + 金色天线，星际摸鱼', price: 260, acc: 'astroHelmet', c1: '#BAE6FD', c2: '#FFD43B' },
    { id: 'sp12', kind: 'outfit', shape: 'sp_floatring', name: '典藏 · 甜甜圈游泳圈', desc: '套在腰间的草莓糖霜彩针甜甜圈泳圈，超萌！', price: 240, acc: 'floatRing', c1: '#FF8FA3', c2: '#F4B860' },

    // 4 款奇遇 Friends 全员统一团服
    { id: 'sp13', kind: 'friends', shape: 'sp_sailorhat', name: '奇遇 Friends · 全员水手帽', desc: '干贝/桶苹/乌球/珍石/小盒子统一戴上迷你水手帽', price: 320, acc: 'captainHat', c1: '#1D3557', c2: '#FFFFFF' },
    { id: 'sp14', kind: 'friends', shape: 'sp_sunglasses', name: '奇遇 Friends · 全员酷墨镜', desc: '全员戴上潮流黑墨镜，集体变身桌面大佬天团', price: 300, acc: 'sunglasses', c1: '#1D1A17', c2: '#F5C451' },
    { id: 'sp15', kind: 'friends', shape: 'sp_crown', name: '奇遇 Friends · 全员小皇冠', desc: '五位海洋朋友统统戴上迷你金皇冠出巡', price: 320, acc: 'crown', c1: '#FFD43B', c2: '#E25A2B' },
    { id: 'sp16', kind: 'friends', shape: 'sp_bow', name: '奇遇 Friends · 全员蝴蝶结', desc: '全员别上同款奶油丝带蝴蝶结，萌度翻倍', price: 280, acc: 'headBow', c1: '#FF85A1', c2: '#FFF0F3' },

    // 4 款趣味限定玩法 / 特效升级
    { id: 'sp17', kind: 'perk', shape: 'sp_sponge', name: '彩虹泡泡浴海绵升级', desc: '用海绵擦澡时冒出彩虹流光大泡泡，清洁与快乐双倍飙升', price: 200, c1: '#FFE066', c2: '#74C0FC' },
    { id: 'sp18', kind: 'perk', shape: 'sp_clover', name: '四叶草幸运 T币加成', desc: '奇鱼开心时吐出闪亮大额 T币的概率与面额微幅提升', price: 260, c1: '#52B788', c2: '#FFD43B' },
    { id: 'sp19', kind: 'perk', shape: 'sp_trail', acc: 'vfxStarTrail', name: '星光泡泡拖尾特效', desc: '在衣橱佩戴后，甩动、扔起或弹跳奇鱼时身后留下温柔星光轨迹', price: 240, c1: '#FFE066', c2: '#9D7CE8' },
    { id: 'sp20', kind: 'perk', shape: 'sp_sakura', acc: 'vfxSakura', name: '樱花花瓣飘落特效', desc: '在衣橱佩戴后，甩动、扔起或弹跳奇鱼时自动飘落柔和樱花花瓣', price: 220, c1: '#FFB3C6', c2: '#FF758F' },

    // 7 款 SSR 超级典藏（流动彩虹药水 + 3 款动态翅膀 + 3 个专属新动作！）
    { id: 'sp21', kind: 'dye', ssr: true, shape: 'sp_rainbow_dye', name: 'SSR · 炫光彩虹染色药水', desc: '超级典藏！喝下后奇鱼全身化作发光流动渐变彩虹色，随时可还原', price: 480, rainbow: true, c1: '#FF6B8B', c2: '#74C0FC' },
    { id: 'sp22', kind: 'outfit', ssr: true, shape: 'sp_angel_wings', name: 'SSR · 圣洁天使羽翼', desc: '超级典藏！背部双层雪白金边羽翼，随呼吸轻柔扇动', price: 460, acc: 'angelWings', c1: '#FFFDF9', c2: '#E8D5A3' },
    { id: 'sp23', kind: 'outfit', ssr: true, shape: 'sp_demon_wings', name: 'SSR · 暗夜小恶魔蝠翼', desc: '超级典藏！酒红暗黑小蝙蝠翅膀，配恶魔角绝配', price: 460, acc: 'demonWings', c1: '#9E1938', c2: '#3D1020' },
    { id: 'sp24', kind: 'outfit', ssr: true, shape: 'sp_butterfly_wings', name: 'SSR · 幻彩蝴蝶仙子翼', desc: '超级典藏！半透明粉蓝紫梦幻蝴蝶大翅膀，带金色翅脉', price: 480, acc: 'butterflyWings', c1: '#FF9CE3', c2: '#94E8FF' },
    { id: 'sp25', kind: 'action', ssr: true, shape: 'sp_disco', name: 'SSR · 动作「魔性迪斯科狂舞」', desc: '解锁专属动作：头顶降下旋转迪斯科灯球，彩色聚光灯下狂舞！', price: 380, action: 'disco', c1: '#E2E8F0', c2: '#FF6B9D' },
    { id: 'sp26', kind: 'action', ssr: true, shape: 'sp_levitate', name: 'SSR · 动作「悬浮法阵升仙」', desc: '解锁专属动作：奇鱼凌空漂浮，脚下展开金色旋转星阵！', price: 380, action: 'levitate', c1: '#FFD43B', c2: '#FFF3B0' },
    { id: 'sp27', kind: 'action', ssr: true, shape: 'sp_superhero', name: 'SSR · 动作「闪电超人冲刺」', desc: '解锁专属动作：披上红披风凌空加速，拉出金色超燃流线！', price: 380, action: 'superhero', c1: '#E63946', c2: '#FFD43B' },
    // 3 款特别柜台限定发型
    { id: 'sp28', kind: 'outfit', shape: 'sp_wolfcut', name: '限定发型 · 酷炫狼尾短发', desc: '层次感满满的酷炫暗黑狼尾短发，帅气值拉满', price: 220, acc: 'wolfCut', c1: '#252329', c2: '#5A5563' },
    { id: 'sp29', kind: 'outfit', shape: 'sp_curls', name: '限定发型 · 梦幻公主大波浪', desc: '柔顺金棕大波浪卷发，优雅可爱双倍加成', price: 240, acc: 'princessCurls', c1: '#F2C57C', c2: '#C48B3B' },
    { id: 'sp30', kind: 'outfit', shape: 'sp_afro', name: '限定发型 · 蓬松爆炸头', desc: '超大颗圆滚滚蓬松爆炸头，回头率 200%！', price: 200, acc: 'afroHair', c1: '#2B211E', c2: '#5C4A44' },
  ];

  // 盲盒小概率开出的搞笑垃圾 / 翻车物品
  const DUDS = [
    { id: 'dud1', type: 'food', name: '发霉的过期面包', price: 2, hunger: 3, happy: -6, like: 'weird', shape: 'dud_bread', c1: '#B8A88A', c2: '#6B9B59', c3: '#7A6B52', line: '咳咳！！这面包都长绿毛了！！盲盒老板出来挨打！' },
    { id: 'dud2', type: 'food', name: '被啃剩的鱼骨头', price: 1, hunger: 1, happy: -5, like: 'weird', shape: 'dud_bone', c1: '#E9ECEF', c2: '#ADB5BD', c3: '#6C757D', line: '啥啊，谁吃完剩下的鱼骨头塞进盲盒里了……' },
    { id: 'dud3', type: 'prop', kind: 'dud', name: '漏水的旧草鞋', price: 1, hunger: 0, happy: -4, like: 'weird', shape: 'dud_shoe', c1: '#C9A86A', c2: '#7A5C2E', c3: '#4EA8DE', line: '钓鱼佬的噩梦：一只湿漉漉的破草鞋！' },
    { id: 'dud4', type: 'prop', kind: 'dud', name: '泡软的纸箱碎片', price: 1, hunger: 0, happy: -4, like: 'weird', shape: 'dud_box', c1: '#C89B6E', c2: '#8C5A2B', c3: '#74C0FC', line: '这纸箱泡得软塌塌的，连钻盒子都钻不进去啦！' },
  ];

  // =========================================================================
  // 冬季限定美食与饮品（11月~次年2月随机在小卖部上架！）
  // =========================================================================
  const WINTER_FOODS = [
    { id: 'wf01', type: 'food', winter: true, name: '冬日限定 · 苹果糖', price: 34, hunger: 16, happy: 24, like: 'fav', shape: 'candyapple', c1: '#E63946', c2: '#FFB3C1', c3: '#8D5524', line: '咔嚓咬碎亮晶晶的糖壳，里面是脆甜苹果！冬日祭典最爱！' },
    { id: 'wf02', type: 'food', winter: true, name: '冬日限定 · 糖炒栗子', price: 28, hunger: 18, happy: 22, like: 'fav', shape: 'chestnut', c1: '#8D4925', c2: '#F2C185', c3: '#4A2511', line: '热乎乎甜糯糯，捧在六条腿中间还能顺便暖手！' },
    { id: 'wf03', type: 'food', winter: true, name: '冬日限定 · 流蜜烤红薯', price: 26, hunger: 22, happy: 22, like: 'fav', shape: 'sweetpotato', c1: '#9E3A4A', c2: '#FFB703', c3: '#6B2230', line: '掰开还会冒热气！冬天街角最幸福的香气！' },
    { id: 'wf04', type: 'food', winter: true, name: '冬日限定 · 关东煮拼盘', price: 32, hunger: 20, happy: 16, like: 'ok', shape: 'oden', c1: '#F4D399', c2: '#D98E54', c3: '#6B4226', line: '热汤暖暖的，萝卜和竹轮炖得刚刚好～' },
    { id: 'wf05', type: 'food', winter: true, name: '冬日限定 · 姜饼小人', price: 24, hunger: 14, happy: 8, like: 'meh', shape: 'gingerbread', c1: '#B56B35', c2: '#FFFDF8', c3: '#E63946', line: '造型挺可爱的，但生姜味有点冲，奇鱼觉得一般般啦…' },
    { id: 'wf06', type: 'food', winter: true, name: '冬日限定 · 芝士烤年糕', price: 30, hunger: 18, happy: 17, like: 'ok', shape: 'mochi', c1: '#FFF3C4', c2: '#E29547', c3: '#B56B35', line: '烤得外脆里糯还能拉丝，趁热吃挺不错！' },
  ];

  const WINTER_DRINKS = [
    { id: 'wd01', type: 'drink', winter: true, name: '冬日限定 · 肉桂热红酒', price: 42, hunger: 10, happy: 26, like: 'fav', shape: 'mulledwine', c1: '#8C1428', c2: '#FF9F1C', c3: '#7F4F24', line: '暖呼呼的肉桂橙香！喝一口脸颊热热的，超有冬日氛围！' },
    { id: 'wd02', type: 'drink', winter: true, name: '冬日限定 · 奶油蛋奶酒', price: 40, hunger: 14, happy: 18, like: 'ok', shape: 'eggnog', c1: '#FFF3D1', c2: '#FFFFFF', c3: '#B08968', line: '绵密奶香里带一点肉豆蔻味，慢悠悠喝很惬意～' },
    { id: 'wd03', type: 'drink', winter: true, name: '冬日限定 · 烤棉花糖热可可', price: 34, hunger: 14, happy: 24, like: 'fav', shape: 'hotcocoa', c1: '#6F4E37', c2: '#FFFDF8', c3: '#D9483B', line: '烤到微焦的棉花糖化在热可可里，甜进心坎里！' },
    { id: 'wd04', type: 'drink', winter: true, name: '冬日限定 · 焦糖烤布蕾拿铁', price: 36, hunger: 12, happy: 16, like: 'ok', shape: 'mug', c1: '#C68B59', c2: '#F4A236', c3: '#5C3A21', line: '顶上那层脆焦糖挺加分的，暖手又提神～' },
    { id: 'wd05', type: 'drink', winter: true, name: '冬日限定 · 姜汁红糖撞奶', price: 28, hunger: 12, happy: 7, like: 'meh', shape: 'mug', c1: '#E6B89C', c2: '#FFFDF8', c3: '#8D5524', line: '是很养生啦……不过姜味有点辣嗓子，奇鱼抿两口就放下咯。' },
    { id: 'wd06', type: 'drink', winter: true, name: '冬日限定 · 桂花酒酿小圆子', price: 32, hunger: 16, happy: 23, like: 'fav', shape: 'soup', c1: '#FFF9E6', c2: '#FFD43B', c3: '#D4A373', line: '糯叽叽小圆子配满碗桂花香，冬天续命神器！' },
  ];

  // 小卖部隐藏铃铛专属：旺仔牛奶（每天仅限摇铃买 1 瓶，50 T币，奇鱼超级最爱！）
  const WANGZAI_MILK = {
    id: 'wangzai_milk', type: 'drink', secret: true,
    name: '隐藏款 · 旺仔牛奶', price: 50, hunger: 18, happy: 34, like: 'fav',
    shape: 'wangzai', c1: '#E63946', c2: '#FFD43B', c3: '#FFFDF8',
    line: '再看我就把你喝掉！！奇鱼最最最爱的旺仔牛奶，开心到六条腿起飞！！',
  };

  // 奇鱼真实个人口味微调（多数仍为超爱/还不错，少数看起来好吃的在它个人口味里其实是「一般般」或「吃不惯」！）
  const PERSONAL_TASTE_QUIRKS = {
    f08: { like: 'meh', happy: 8, line: '大家都说这个挺香的，但奇鱼觉得油乎乎的，一般般吧～' },
    f15: { like: 'meh', happy: 8, line: '看起来很高级，其实奇鱼吃不出特别惊艳的感觉，还行吧…' },
    f22: { like: 'weird', happy: 2, line: '虽然大家都很爱吃，但奇鱼个人真的吃不惯这个口感，皱眉头！' },
    f31: { like: 'meh', happy: 9, line: '甜度稍微有点齁，奇鱼吃两口就饱啦，一般般～' },
    f44: { like: 'meh', happy: 8, line: '卖相满分！不过味道对奇鱼来说中规中矩啦～' },
    f58: { like: 'weird', happy: 3, line: '唔……看起来挺好吃的，但奇鱼个人实在欣赏不来这股味儿！' },
    f66: { like: 'meh', happy: 8, line: '嚼着嚼着有点累，奇鱼觉得普普通通啦～' },
    f79: { like: 'meh', happy: 9, line: '不难吃，但也没到让六条腿跳舞的程度，一般般～' },
    d06: { like: 'meh', happy: 7, line: '有点太苦啦，奇鱼还是更喜欢甜甜的饮料，一般般吧…' },
    d19: { like: 'weird', happy: 2, line: '虽然是网红款，但奇鱼喝了一口就陷入沉思……个人不太行！' },
    d27: { like: 'meh', happy: 8, line: '清爽是清爽，就是味道太淡啦，奇鱼觉得一般般～' },
  };

  const FOODS = RAW_FOODS.map(([id, name, price, hunger, happy, like, shape, c1, c2, c3, line]) => {
    const q = PERSONAL_TASTE_QUIRKS[id];
    return {
      id, type: 'food', name, price, hunger,
      happy: q ? q.happy : happy,
      like: q ? q.like : like,
      shape, c1, c2, c3,
      line: q ? q.line : line,
    };
  });

  const DRINKS = RAW_DRINKS.map(([id, name, price, hunger, happy, like, shape, c1, c2, c3, line]) => {
    const q = PERSONAL_TASTE_QUIRKS[id];
    return {
      id, type: 'drink', name, price, hunger,
      happy: q ? q.happy : happy,
      like: q ? q.like : like,
      shape, c1, c2, c3,
      line: q ? q.line : line,
    };
  });

  const SPECIALS = SPECIAL_ITEMS.map((s) => ({ ...s, type: 'special' }));

  // =========================================================================
  // Crisp Hand-Drawn SVG Illustration Renderer for EVERY item (Zero Emoji!)
  // =========================================================================
  function renderShopItemSvg(item, size = 48) {
    const s = item.shape || item.kind || 'mochi';
    const c1 = item.c1 || '#E25A2B';
    const c2 = item.c2 || '#FFFDF8';
    const c3 = item.c3 || '#5C3A21';
    let inner = '';

    if (s === 'citrus') {
      // Real sliced citrus wedge (e.g. Green Lime / Lemon / Grapefruit!)
      inner = `
        <circle cx="24" cy="24" r="16" fill="${c1}" stroke="${c3}" stroke-width="2"/>
        <circle cx="24" cy="24" r="12.5" fill="${c2}"/>
        <path d="M24 12v24M12 24h24M15.5 15.5l17 17M32.5 15.5l-17 17" stroke="${c1}" stroke-width="1.8" stroke-linecap="round"/>
        <circle cx="24" cy="24" r="2.2" fill="${c2}"/>`;
    } else if (s === 'sushi') {
      inner = `
        <rect x="9" y="24" width="30" height="12" rx="6" fill="${c2}" stroke="#D8CFC2" stroke-width="1.6"/>
        <path d="M7 25c2-10 32-10 34 0-3 4-31 4-34 0z" fill="${c1}" stroke="#B84B32" stroke-width="1.4"/>
        <path d="M14 19l4 6M22 18l4 7M30 19l3 5" stroke="${c3}" stroke-width="1.8" stroke-linecap="round" opacity="0.8"/>`;
    } else if (s === 'maki') {
      inner = `
        <rect x="10" y="16" width="28" height="20" rx="5" fill="${c2}" stroke="#1D1A17" stroke-width="1.8"/>
        <ellipse cx="24" cy="16" rx="14" ry="5.5" fill="${c3}" stroke="#1D1A17" stroke-width="1.6"/>
        <ellipse cx="24" cy="16" rx="8.5" ry="3.2" fill="${c1}"/>`;
    } else if (s === 'onigiri') {
      inner = `
        <path d="M24 9c4 0 15 17 15 24 0 3-3 5-15 5S9 36 9 33c0-7 11-24 15-24z" fill="${c1}" stroke="#D6CDC0" stroke-width="1.6"/>
        <rect x="17" y="27" width="14" height="11" rx="2" fill="${c2}"/>
        <circle cx="24" cy="20" r="3" fill="${c3}"/>`;
    } else if (s === 'bowl' || s === 'noodle') {
      inner = `
        <path d="M8 22h32a16 14 0 0 1-32 0z" fill="${c3}" stroke="#1D1A17" stroke-width="1.6"/>
        <ellipse cx="24" cy="22" rx="15" ry="4.5" fill="${c1}"/>
        <circle cx="19" cy="21" r="3" fill="${c2}"/><circle cx="28" cy="22" r="2.6" fill="${c2}"/>
        ${s === 'noodle' ? '<path d="M16 10l18 6M22 8l14 6" stroke="#8D5524" stroke-width="2" stroke-linecap="round"/>' : ''}
        <rect x="17" y="35" width="14" height="3" rx="1.5" fill="${c3}"/>`;
    } else if (s === 'stargazy') {
      // Iconic Stargazy Pie: golden round pie dish with 3 wide-eyed fish heads poking vertically out staring at the sky!
      inner = `
        <path d="M11 26l-2-13c2-2 5-2 6 1l2 12z" fill="${c2}" stroke="#3B5368" stroke-width="1.3"/>
        <circle cx="12" cy="17" r="1.4" fill="#FFFDF8"/><circle cx="12" cy="17" r="0.7" fill="#1D1A17"/>
        <path d="M21 24l1-15c2-2 5-2 6 1l-1 14z" fill="${c2}" stroke="#3B5368" stroke-width="1.3"/>
        <circle cx="24" cy="14" r="1.5" fill="#FFFDF8"/><circle cx="24" cy="14" r="0.8" fill="#1D1A17"/>
        <path d="M31 26l2-13c2-2 5-2 5 1l-2 12z" fill="${c2}" stroke="#3B5368" stroke-width="1.3"/>
        <circle cx="35" cy="17" r="1.4" fill="#FFFDF8"/><circle cx="35" cy="17" r="0.7" fill="#1D1A17"/>
        <path d="M7 27h34l-3 10H10l-3-10z" fill="#D98A36" stroke="#8C5214" stroke-width="1.6" stroke-linejoin="round"/>
        <ellipse cx="24" cy="27" rx="17" ry="4.5" fill="${c1}" stroke="#8C5214" stroke-width="1.5"/>`;
    } else if (s === 'dud_bread') {
      inner = `
        <path d="M11 21c0-6 6-10 13-10s13 4 13 10v14H11V21z" fill="${c1}" stroke="${c3}" stroke-width="1.7"/>
        <circle cx="18" cy="22" r="3.6" fill="${c2}"/><circle cx="29" cy="28" r="4.2" fill="${c2}"/><circle cx="24" cy="17" r="2.2" fill="${c2}"/>`;
    } else if (s === 'dud_bone') {
      inner = `
        <path d="M10 24h24M16 17v14M22 16v16M28 18v12M34 24l6-5v10z" stroke="${c2}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="10" cy="24" r="4.5" fill="${c1}" stroke="${c2}" stroke-width="1.6"/>`;
    } else if (s === 'dud_shoe' || s === 'dud_box') {
      inner = `
        <rect x="10" y="16" width="28" height="20" rx="5" fill="${c1}" stroke="${c2}" stroke-width="1.7" stroke-dasharray="4 2"/>
        <path d="M16 26l6-6 4 5 6-5" stroke="${c3}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    } else if (s === 'sp_wolfcut') {
      inner = `<path d="M10 34c-1-14 5-22 14-22s15 8 14 22l-5-8-5 5-4-6-4 6-5-5z" fill="#252329" stroke="#141317" stroke-width="1.6"/>`;
    } else if (s === 'sp_curls') {
      inner = `<circle cx="13" cy="24" r="7" fill="#F2C57C" stroke="#C48B3B" stroke-width="1.4"/><circle cx="35" cy="24" r="7" fill="#F2C57C" stroke="#C48B3B" stroke-width="1.4"/><circle cx="14" cy="33" r="6" fill="#F2C57C" stroke="#C48B3B" stroke-width="1.4"/><circle cx="34" cy="33" r="6" fill="#F2C57C" stroke="#C48B3B" stroke-width="1.4"/><path d="M12 20c3-9 21-9 24 0" fill="#F2C57C" stroke="#C48B3B" stroke-width="1.5"/>`;
    } else if (s === 'sp_afro') {
      inner = `<circle cx="16" cy="20" r="8" fill="#2B211E"/><circle cx="32" cy="20" r="8" fill="#2B211E"/><circle cx="24" cy="16" r="9.5" fill="#2B211E"/><circle cx="15" cy="29" r="7.5" fill="#2B211E"/><circle cx="33" cy="29" r="7.5" fill="#2B211E"/>`;
    } else if (s === 'cake') {
      inner = `
        <path d="M10 22l22-10 6 10v14H10V22z" fill="${c1}" stroke="#9E6A3A" stroke-width="1.5" stroke-linejoin="round"/>
        <rect x="10" y="27" width="28" height="3.5" fill="${c2}"/>
        <path d="M10 22h28" stroke="${c2}" stroke-width="3" stroke-linecap="round"/>
        <circle cx="24" cy="14" r="3.6" fill="${c3}"/>`;
    } else if (s === 'mochi' || s === 'eggroll') {
      inner = `
        <ellipse cx="24" cy="27" rx="15" ry="11" fill="${c1}" stroke="#D4C7B8" stroke-width="1.6"/>
        <circle cx="24" cy="19" r="5" fill="${c2}"/>
        <path d="M21 15l3 2 3-2" stroke="${c3}" stroke-width="2" stroke-linecap="round" fill="none"/>`;
    } else if (s === 'donut') {
      inner = `
        <circle cx="24" cy="24" r="14" fill="${c2}" stroke="#A66D2E" stroke-width="1.6"/>
        <path d="M11 22c2-9 24-9 26 0-2 3-5 1-8 3s-5-2-9 0-7 0-9-3z" fill="${c1}"/>
        <circle cx="24" cy="24" r="5" fill="#FFFDF8" stroke="#A66D2E" stroke-width="1.4"/>
        <circle cx="18" cy="17" r="1.4" fill="${c3}"/><circle cx="29" cy="18" r="1.4" fill="${c3}"/>`;
    } else if (s === 'burger') {
      inner = `
        <path d="M10 22c0-8 28-8 28 0H10z" fill="${c1}" stroke="#A66D2E" stroke-width="1.5"/>
        <rect x="9" y="22" width="30" height="4" rx="2" fill="${c3}"/>
        <rect x="10" y="26" width="28" height="4.5" rx="2" fill="${c2}"/>
        <rect x="11" y="30.5" width="26" height="5" rx="2.5" fill="${c1}" stroke="#A66D2E" stroke-width="1.4"/>`;
    } else if (s === 'fries') {
      inner = `
        <rect x="14" y="10" width="4" height="16" rx="1.5" fill="${c1}" stroke="#C98A00" stroke-width="1"/>
        <rect x="20" y="8" width="4" height="18" rx="1.5" fill="${c1}" stroke="#C98A00" stroke-width="1"/>
        <rect x="26" y="10" width="4" height="16" rx="1.5" fill="${c1}" stroke="#C98A00" stroke-width="1"/>
        <rect x="31" y="13" width="4" height="13" rx="1.5" fill="${c1}" stroke="#C98A00" stroke-width="1"/>
        <path d="M11 21h26l-3 17H14l-3-17z" fill="${c2}" stroke="#9E1C1C" stroke-width="1.5"/>`;
    } else if (s === 'pizza') {
      inner = `
        <path d="M24 9l15 28H9L24 9z" fill="${c2}" stroke="#C98A00" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M11 33h26" stroke="#C97A2B" stroke-width="4.5" stroke-linecap="round"/>
        <circle cx="24" cy="21" r="2.8" fill="${c1}"/><circle cx="19" cy="28" r="2.6" fill="${c1}"/><circle cx="28" cy="27" r="2.2" fill="${c3}"/>`;
    } else if (s === 'icecream') {
      inner = `
        <path d="M17 24h14l-7 16-7-16z" fill="${c3}" stroke="#9E6024" stroke-width="1.5" stroke-linejoin="round"/>
        <circle cx="20" cy="20" r="7" fill="${c1}"/><circle cx="28" cy="20" r="7" fill="${c2}"/>
        <circle cx="24" cy="14" r="6.5" fill="${c1}"/>`;
    } else if (s === 'dumpling') {
      inner = `
        <path d="M10 30c0-10 6-16 14-16s14 6 14 16c0 4-6 6-14 6s-14-2-14-6z" fill="${c1}" stroke="${c3}" stroke-width="1.6"/>
        <path d="M15 20c3-2 6-2 9-2s6 0 9 2" stroke="${c2}" stroke-width="2" stroke-linecap="round" fill="none"/>`;
    } else if (s === 'berry' || s === 'peach' || s === 'grape' || s === 'melon') {
      if (s === 'melon') {
        inner = `
          <path d="M9 28a15 15 0 0 1 30 0z" fill="${c1}" stroke="${c2}" stroke-width="3.2"/>
          <circle cx="19" cy="23" r="1.4" fill="${c3}"/><circle cx="24" cy="20" r="1.4" fill="${c3}"/><circle cx="29" cy="23" r="1.4" fill="${c3}"/>`;
      } else if (s === 'grape') {
        inner = `
          <circle cx="19" cy="18" r="5" fill="${c1}"/><circle cx="29" cy="18" r="5" fill="${c1}"/>
          <circle cx="24" cy="23" r="5.2" fill="${c2}"/><circle cx="18" cy="27" r="4.8" fill="${c1}"/>
          <circle cx="30" cy="27" r="4.8" fill="${c1}"/><circle cx="24" cy="33" r="4.8" fill="${c2}"/>
          <path d="M24 12V8" stroke="#5C3A21" stroke-width="2.2" stroke-linecap="round"/>`;
      } else {
        inner = `
          <path d="M24 14c8 0 13 6 11 14-1.5 6-7 10-11 10s-9.5-4-11-10c-2-8 3-14 11-14z" fill="${c1}" stroke="#B83B3B" stroke-width="1.4"/>
          <path d="M19 14c2-4 5-4 5-1 0-3 3-3 5 1" fill="${c2}"/>`;
      }
    } else if (s === 'durian') {
      // Real plump golden durian lobe!
      inner = `
        <path d="M12 27c0-10 8-16 17-14 7 1.5 9 8 7 14-2 6-10 10-16 9-5-1-8-4-8-9z" fill="${c1}" stroke="${c3}" stroke-width="1.8"/>
        <path d="M19 19c4-1 8 0 11 3" stroke="${c2}" stroke-width="2.6" stroke-linecap="round" fill="none"/>`;
    } else if (s === 'fish') {
      // Real grilled saury fish with head, eye, grill marks & forked tail!
      inner = `
        <path d="M7 24c5-7 17-8 27-3l7-5-2 8 2 8-7-5c-10 5-22 4-27-3z" fill="${c1}" stroke="#3B5368" stroke-width="1.6" stroke-linejoin="round"/>
        <circle cx="13" cy="23" r="1.8" fill="#1D1A17"/>
        <path d="M19 20l2 8M25 20l2 8M30 21l1.5 6" stroke="${c2}" stroke-width="1.5" stroke-linecap="round"/>`;
    } else if (s === 'steak') {
      // Real bone-in rib / steak with white bone tip & sear grill lines!
      inner = `
        <path d="M12 22c2-8 14-11 22-7 6 3 7 12 1 17-5 4-15 5-20 1-4-3-5-7-3-11z" fill="${c1}" stroke="#5C2014" stroke-width="1.7"/>
        <circle cx="16" cy="27" r="4" fill="#FFFDF8" stroke="#D8CFC2" stroke-width="1.4"/>
        <path d="M23 19l6 6M28 17l6 6M22 25l6 6" stroke="${c2}" stroke-width="1.8" stroke-linecap="round" opacity="0.75"/>`;
    } else if (s === 'shell') {
      // Real fluted scallop shell with garlic butter & scallion!
      inner = `
        <path d="M8 29c0-10 7-17 16-17s16 7 16 17c0 3-4 6-16 6s-16-3-16-6z" fill="${c1}" stroke="#9E6A3A" stroke-width="1.6"/>
        <path d="M24 34V14M17 33l-3-16M31 33l3-16" stroke="#C98A4B" stroke-width="1.2"/>
        <ellipse cx="24" cy="24" rx="7" ry="4.5" fill="${c2}"/>
        <circle cx="22" cy="23" r="1.4" fill="${c3}"/><circle cx="26" cy="25" r="1.4" fill="${c3}"/>`;
    } else if (s === 'taco') {
      // Real folded crunchy taco with lettuce & tomato filling!
      inner = `
        <path d="M9 28a15 15 0 0 1 30 0z" fill="${c3}" opacity="0.9"/>
        <circle cx="18" cy="21" r="3" fill="${c2}"/><circle cx="29" cy="20" r="3" fill="${c2}"/>
        <path d="M8 31c0-10 7-15 16-15s16 5 16 15H8z" fill="${c1}" stroke="#B87A14" stroke-width="1.8" stroke-linejoin="round"/>
        <circle cx="17" cy="26" r="1.2" fill="#B87A14"/><circle cx="26" cy="24" r="1.2" fill="#B87A14"/><circle cx="32" cy="27" r="1.2" fill="#B87A14"/>`;
    } else if (s === 'pancake' || s === 'waffle') {
      if (s === 'waffle') {
        inner = `
          <rect x="10" y="13" width="28" height="24" rx="5" fill="${c1}" stroke="#9E5A14" stroke-width="1.7"/>
          <path d="M17 13v24M24 13v24M31 13v24M10 21h28M10 29h28" stroke="#B86B1A" stroke-width="1.3"/>
          <circle cx="24" cy="21" r="4.5" fill="${c2}"/><circle cx="24" cy="18" r="2.6" fill="${c3}"/>`;
      } else {
        inner = `
          <ellipse cx="24" cy="31" rx="15" ry="5.5" fill="${c1}" stroke="${c3}" stroke-width="1.5"/>
          <ellipse cx="24" cy="25" rx="14" ry="5.5" fill="${c1}" stroke="${c3}" stroke-width="1.5"/>
          <ellipse cx="24" cy="19" rx="13" ry="5" fill="${c1}" stroke="${c3}" stroke-width="1.5"/>
          <rect x="20" y="13" width="8" height="4.5" rx="1.5" fill="${c2}" stroke="#D9A024" stroke-width="1"/>`;
      }
    } else if (s === 'roll' || s === 'takoyaki') {
      if (s === 'takoyaki') {
        inner = `
          <path d="M7 27h34l-5 10H12l-5-10z" fill="#E8C79B" stroke="#9E6A3A" stroke-width="1.5"/>
          <circle cx="16" cy="24" r="6" fill="${c1}" stroke="${c2}" stroke-width="1.4"/>
          <circle cx="24" cy="22" r="6.2" fill="${c1}" stroke="${c2}" stroke-width="1.4"/>
          <circle cx="32" cy="24" r="6" fill="${c1}" stroke="${c2}" stroke-width="1.4"/>
          <path d="M13 21c4-2 18-2 22 0" stroke="${c2}" stroke-width="2" stroke-linecap="round"/>`;
      } else {
        inner = `
          <circle cx="24" cy="24" r="14" fill="${c1}" stroke="${c3}" stroke-width="1.7"/>
          <path d="M24 15a9 9 0 1 1-7 14 5.5 5.5 0 1 1 8-6" stroke="${c2}" stroke-width="2.6" stroke-linecap="round" fill="none"/>`;
      }
    } else if (s === 'skewer' || s === 'shrimp' || s === 'croissant' || s === 'pudding' || s === 'macaron' || s === 'cupcake') {
      if (s === 'skewer') {
        inner = `
          <path d="M11 37L37 11" stroke="${c3}" stroke-width="2.4" stroke-linecap="round"/>
          <circle cx="19" cy="29" r="5.2" fill="${c1}" stroke="${c2}" stroke-width="1.4"/>
          <circle cx="25" cy="23" r="5.2" fill="${c1}" stroke="${c2}" stroke-width="1.4"/>
          <circle cx="31" cy="17" r="5.2" fill="${c1}" stroke="${c2}" stroke-width="1.4"/>`;
      } else if (s === 'shrimp') {
        inner = `
          <path d="M14 28c-2-10 6-16 15-14 6 1.5 9 6 7 12-1.5 4-6 4-8 1-2-3-5-3-7-1-2 2-5 5-7 2z" fill="${c1}" stroke="#B83B28" stroke-width="1.6"/>
          <path d="M11 28l-4 5 6 1M11 28l-2 7" stroke="${c2}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M21 15l2 6M27 15l1 6" stroke="${c3}" stroke-width="1.6" stroke-linecap="round"/>`;
      } else if (s === 'croissant') {
        inner = `
          <path d="M9 28c2-11 10-15 15-15s13 4 15 15c-4 3-9 1-15 1s-11 2-15-1z" fill="${c1}" stroke="${c3}" stroke-width="1.6"/>
          <path d="M17 15l2 13M31 15l-2 13M24 13v15" stroke="${c2}" stroke-width="1.6" stroke-linecap="round"/>`;
      } else if (s === 'macaron') {
        inner = `
          <rect x="10" y="14" width="28" height="8" rx="4" fill="${c1}"/>
          <rect x="11" y="22" width="26" height="4.5" rx="2" fill="${c2}"/>
          <rect x="10" y="26.5" width="28" height="8" rx="4" fill="${c1}"/>`;
      } else {
        inner = `
          <path d="M13 24h22l-3 14H16l-3-14z" fill="${c1}" stroke="${c3}" stroke-width="1.5"/>
          <path d="M12 24c0-7 6-12 12-12s12 5 12 12H12z" fill="${c2}"/>
          <circle cx="24" cy="12" r="3" fill="${c3}"/>`;
      }
    } else if (s === 'boba' || s === 'tallcup' || s === 'soda') {
      // Crisp illustrated drink cup with straw & ice/pearls!
      inner = `
        <path d="M26 6l3 10" stroke="#1D1A17" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M13 15h22l-3 24H16l-3-24z" fill="${c1}" stroke="#1D1A17" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M11 15h26" stroke="#1D1A17" stroke-width="2.2" stroke-linecap="round"/>
        <rect x="14.5" y="16" width="19" height="4.5" rx="2" fill="${c2}" opacity="0.88"/>
        ${s === 'boba' ? `<circle cx="19" cy="34" r="2.1" fill="${c3}"/><circle cx="24" cy="35" r="2.1" fill="${c3}"/><circle cx="29" cy="34" r="2.1" fill="${c3}"/><circle cx="22" cy="31" r="1.9" fill="${c3}"/>` : `<circle cx="20" cy="27" r="2.2" fill="${c2}" opacity="0.7"/><circle cx="28" cy="25" r="1.8" fill="${c2}" opacity="0.7"/><circle cx="24" cy="32" r="2" fill="${c2}" opacity="0.7"/>`}`;
    } else if (s === 'mug') {
      inner = `
        <path d="M12 16h20v16a6 6 0 0 1-6 6h-8a6 6 0 0 1-6-6V16z" fill="${c1}" stroke="#1D1A17" stroke-width="1.6"/>
        <path d="M32 19h4a4 4 0 0 1 0 8h-4" fill="none" stroke="#1D1A17" stroke-width="2"/>
        <ellipse cx="22" cy="16" rx="10" ry="3" fill="${c2}" stroke="#1D1A17" stroke-width="1.4"/>`;
    } else if (s === 'bottle') {
      inner = `
        <rect x="20" y="7" width="8" height="5" rx="1.5" fill="${c3}"/>
        <path d="M19 12h10l3 8v17a3 3 0 0 1-3 3H19a3 3 0 0 1-3-3V20l3-8z" fill="${c1}" stroke="#1D1A17" stroke-width="1.6"/>
        <rect x="17" y="22" width="14" height="9" rx="2" fill="${c2}" opacity="0.9"/>`;
    } else if (s === 'dye') {
      // Glowing glass dye potion bottle!
      inner = `
        <rect x="20" y="7" width="8" height="5" rx="1.5" fill="#C68B59" stroke="#7A4229" stroke-width="1.4"/>
        <path d="M20 12h8v4l7 10a9 9 0 0 1-7.5 14h-7A9 9 0 0 1 13 26l7-10v-4z" fill="${c2}" stroke="#1D1A17" stroke-width="1.6"/>
        <path d="M14.5 27.5h19a7.5 7.5 0 0 1-6 11h-7a7.5 7.5 0 0 1-6-11z" fill="${c1}"/>
        <circle cx="21" cy="31" r="2" fill="#FFFDF8" opacity="0.75"/>`;
    } else if (s === 'sp_royalcape') {
      inner = `
        <path d="M13 13h22l6 24H7l6-24z" fill="#8C1428" stroke="#F5C451" stroke-width="1.7" stroke-linejoin="round"/>
        <rect x="11" y="11" width="26" height="7" rx="3.5" fill="#FFFDF8" stroke="#D8CFC2" stroke-width="1.2"/>
        <circle cx="24" cy="18" r="3" fill="#FFD43B"/>`;
    } else if (s === 'sp_helmet') {
      inner = `
        <circle cx="24" cy="25" r="14" fill="rgba(186,230,253,0.45)" stroke="#38BDF8" stroke-width="2"/>
        <path d="M15 20a9 9 0 0 1 8-6" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M35 16l5-6" stroke="#64748B" stroke-width="2" stroke-linecap="round"/><circle cx="40" cy="9" r="2.6" fill="#FFD43B"/>`;
    } else if (s === 'sp_floatring') {
      inner = `
        <ellipse cx="24" cy="26" rx="16" ry="10" fill="#F4B860" stroke="#C98A32" stroke-width="1.6"/>
        <ellipse cx="24" cy="24" rx="15" ry="7.5" fill="#FF8FA3"/>
        <ellipse cx="24" cy="25" rx="6" ry="3.2" fill="#FFFDF8"/>
        <circle cx="15" cy="23" r="1.4" fill="#FFE066"/><circle cx="32" cy="22" r="1.4" fill="#74C0FC"/>`;
    } else if (s === 'sp_cakehat') {
      // Real strawberry cream cake hat!
      inner = `
        <rect x="10" y="21" width="28" height="16" rx="4" fill="#FFE8B6" stroke="#D49A4A" stroke-width="1.6"/>
        <rect x="11" y="28" width="26" height="3.5" fill="#FF758F"/>
        <circle cx="14" cy="21" r="4" fill="#FFFFFF"/><circle cx="21" cy="20" r="4.2" fill="#FFFFFF"/>
        <circle cx="28" cy="20" r="4.2" fill="#FFFFFF"/><circle cx="34" cy="21" r="4" fill="#FFFFFF"/>
        <path d="M24 9c5 1 5 8 0 10-5-2-5-9 0-10z" fill="#E63946"/>
        <path d="M21 10l3 2 3-2" stroke="#52B788" stroke-width="2" stroke-linecap="round"/>`;
    } else if (s === 'sp_jellyfish') {
      // Real aurora iridescent jellyfish ruffle dress!
      inner = `
        <path d="M15 11h18l6 22H9l6-22z" fill="#D6BAFF" stroke="#8E6AD9" stroke-width="1.5"/>
        <path d="M15 11h18l4 14H11l4-14z" fill="#B8E8FF" opacity="0.72"/>
        <circle cx="13" cy="33" r="5" fill="#FFF0F8" stroke="#B8E8FF" stroke-width="1.3"/>
        <circle cx="21" cy="34" r="5.2" fill="#E0F4FF" stroke="#C4AEFA" stroke-width="1.3"/>
        <circle cx="29" cy="34" r="5.2" fill="#FFF0F8" stroke="#B8E8FF" stroke-width="1.3"/>
        <circle cx="35" cy="33" r="5" fill="#E0F4FF" stroke="#C4AEFA" stroke-width="1.3"/>`;
    } else if (s === 'sp_halo') {
      // Real crescent moon + orbital halo + stars!
      inner = `
        <ellipse cx="24" cy="28" rx="16" ry="5.5" fill="none" stroke="#FFD43B" stroke-width="2.6"/>
        <path d="M14 14a6.5 6.5 0 1 0 6 10 5 5 0 1 1-6-10z" fill="#FFE066" stroke="#C98A00" stroke-width="1.2"/>
        <path d="M33 13l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z" fill="#FFE066" stroke="#C98A00" stroke-width="1"/>`;
    } else if (s === 'sp_tweed') {
      // Real Chanel cream tweed jacket with pearl collar & black trim!
      inner = `
        <rect x="11" y="12" width="26" height="25" rx="4" fill="#FAF2E6" stroke="#241F1C" stroke-width="2"/>
        <path d="M24 12v25" stroke="#241F1C" stroke-width="2"/>
        <circle cx="17" cy="15" r="2" fill="#FFFFFF" stroke="#C8B9A6"/><circle cx="21" cy="17" r="2" fill="#FFFFFF" stroke="#C8B9A6"/>
        <circle cx="27" cy="17" r="2" fill="#FFFFFF" stroke="#C8B9A6"/><circle cx="31" cy="15" r="2" fill="#FFFFFF" stroke="#C8B9A6"/>
        <rect x="14" y="25" width="7" height="6" fill="none" stroke="#241F1C" stroke-width="1.4"/>
        <rect x="27" y="25" width="7" height="6" fill="none" stroke="#241F1C" stroke-width="1.4"/>`;
    } else if (s === 'sp_sailorhat') {
      inner = `
        <ellipse cx="24" cy="31" rx="15" ry="4" fill="#1C222D"/>
        <path d="M12 28L9 16c6-4 24-4 30 0l-3 12H12z" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.5"/>
        <rect x="12" y="24" width="24" height="5" fill="#1D3557"/>
        <circle cx="24" cy="19" r="3" fill="#F5C451"/>`;
    } else if (s === 'sp_sunglasses') {
      inner = `
        <path d="M7 22h34" stroke="#1D1A17" stroke-width="2.6" stroke-linecap="round"/>
        <rect x="8" y="20" width="14" height="11" rx="4" fill="#1D1A17"/>
        <rect x="26" y="20" width="14" height="11" rx="4" fill="#1D1A17"/>
        <path d="M11 23l4 5M29 23l4 5" stroke="rgba(255,255,255,0.45)" stroke-width="2" stroke-linecap="round"/>`;
    } else if (s === 'sp_crown') {
      inner = `
        <path d="M9 32L7 16l9 7 8-11 8 11 9-7-2 16H9z" fill="#FFD43B" stroke="#C98A00" stroke-width="1.8" stroke-linejoin="round"/>
        <circle cx="24" cy="26" r="2.5" fill="#E63946"/>`;
    } else if (s === 'sp_bow') {
      inner = `
        <path d="M24 24L10 15v18l14-9zm0 0l14-9v18l-14-9z" fill="#FF85A1" stroke="#D6456B" stroke-width="1.6" stroke-linejoin="round"/>
        <circle cx="24" cy="24" r="4" fill="#FFF0F3" stroke="#D6456B" stroke-width="1.6"/>`;
    } else if (s === 'sp_sponge') {
      inner = `
        <rect x="9" y="18" width="28" height="17" rx="5" fill="#FFE066" stroke="#C98A00" stroke-width="1.8"/>
        <circle cx="16" cy="25" r="2" fill="#D49A1A"/><circle cx="25" cy="28" r="2.2" fill="#D49A1A"/><circle cx="31" cy="23" r="1.8" fill="#D49A1A"/>
        <circle cx="34" cy="14" r="4.5" fill="#D0EBFF" stroke="#339AF0" stroke-width="1.4"/>
        <circle cx="25" cy="11" r="3" fill="#FFD6E0" stroke="#F06595" stroke-width="1.2"/>`;
    } else if (s === 'sp_clover') {
      inner = `
        <circle cx="19" cy="19" r="6" fill="#52B788"/><circle cx="29" cy="19" r="6" fill="#52B788"/>
        <circle cx="19" cy="29" r="6" fill="#40916C"/><circle cx="29" cy="29" r="6" fill="#40916C"/>
        <circle cx="24" cy="24" r="5" fill="#FFD43B" stroke="#C98A00" stroke-width="1.4"/>`;
    } else if (s === 'sp_sakura') {
      inner = `
        <circle cx="24" cy="15" r="6" fill="#FFB3C6"/><circle cx="33" cy="22" r="6" fill="#FFB3C6"/>
        <circle cx="29" cy="32" r="6" fill="#FFB3C6"/><circle cx="19" cy="32" r="6" fill="#FFB3C6"/>
        <circle cx="15" cy="22" r="6" fill="#FFB3C6"/><circle cx="24" cy="24" r="4" fill="#FFE066"/>`;
    } else if (s === 'sp_rainbow_dye') {
      inner = `
        <defs><linearGradient id="rb_${item.id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FF6B6B"/><stop offset="33%" stop-color="#FFD43B"/><stop offset="66%" stop-color="#51CF66"/><stop offset="100%" stop-color="#74C0FC"/></linearGradient></defs>
        <rect x="20" y="7" width="8" height="5" rx="1.5" fill="#C68B59" stroke="#7A4229" stroke-width="1.4"/>
        <path d="M20 12h8v4l7 10a9 9 0 0 1-7.5 14h-7A9 9 0 0 1 13 26l7-10v-4z" fill="url(#rb_${item.id})" stroke="#1D1A17" stroke-width="1.6"/>
        <circle cx="20" cy="29" r="2.2" fill="#FFFDF8" opacity="0.85"/>`;
    } else if (s === 'sp_angel_wings') {
      inner = `
        <path d="M23 26c-6-12-16-14-17-4 0 8 7 12 17 9zM25 26c6-12 16-14 17-4 0 8-7 12-17 9z" fill="#FFFDF9" stroke="#D4AF37" stroke-width="1.7"/>`;
    } else if (s === 'sp_demon_wings') {
      inner = `
        <path d="M23 25L7 14l4 10-4 6 8-2 8 4zM25 25l16-11-4 10 4 6-8-2-8 4z" fill="#9E1938" stroke="#3D1020" stroke-width="1.6" stroke-linejoin="round"/>`;
    } else if (s === 'sp_butterfly_wings') {
      inner = `
        <path d="M23 24c-6-13-17-12-16-2 1 6 7 7 16 4zm0 2c-8 2-13 9-8 13 4 3 8-2 8-13z" fill="#FF9CE3" stroke="#E5B94E" stroke-width="1.4"/>
        <path d="M25 24c6-13 17-12 16-2-1 6-7 7-16 4zm0 2c8 2 13 9 8 13-4 3-8-2-8-13z" fill="#94E8FF" stroke="#E5B94E" stroke-width="1.4"/>`;
    } else if (s === 'sp_disco') {
      inner = `
        <path d="M24 6v7" stroke="#64748B" stroke-width="2"/>
        <circle cx="24" cy="25" r="12" fill="#E2E8F0" stroke="#475569" stroke-width="1.6"/>
        <path d="M12 25h24M24 13v24M15 18h18M15 32h18" stroke="#94A3B8" stroke-width="1.1"/>
        <circle cx="19" cy="20" r="2.2" fill="#FF6B9D"/><circle cx="29" cy="28" r="2.2" fill="#339AF0"/>`;
    } else if (s === 'sp_levitate') {
      inner = `
        <ellipse cx="24" cy="34" rx="15" ry="4.5" fill="none" stroke="#F59F00" stroke-width="2.2"/>
        <path d="M24 10l3 8.5L36 21l-9 2.5L24 32l-3-8.5L12 21l9-2.5z" fill="#FFE066" stroke="#C98A00" stroke-width="1.4"/>`;
    } else if (s === 'candyapple') {
      // Glossy red candied apple on a wooden stick!
      inner = `
        <path d="M24 28v15" stroke="${c3}" stroke-width="3.2" stroke-linecap="round"/>
        <circle cx="24" cy="21" r="13.5" fill="${c1}" stroke="#9E1C1C" stroke-width="1.8"/>
        <ellipse cx="19" cy="16" rx="4.2" ry="2.4" transform="rotate(-32 19 16)" fill="#FFF" opacity="0.72"/>
        <path d="M24 8c2-3 6-3 7 0-2 2-5 2-7 0z" fill="#52B788"/>`;
    } else if (s === 'chestnut') {
      // Warm roasted chestnuts!
      inner = `
        <path d="M12 31c0-9 5-16 12-18 7 2 12 9 12 18 0 4-5 6-12 6s-12-2-12-6z" fill="${c1}" stroke="${c3}" stroke-width="1.8"/>
        <ellipse cx="24" cy="33" rx="8.5" ry="3.6" fill="${c2}"/>
        <path d="M18 18q6 3 12 0" stroke="#FFF3D1" stroke-width="1.6" stroke-linecap="round" opacity="0.6"/>`;
    } else if (s === 'sweetpotato') {
      // Split steaming roasted sweet potato!
      inner = `
        <path d="M8 29c4-11 26-14 32-4 2 4-3 11-16 11S6 34 8 29z" fill="${c1}" stroke="${c3}" stroke-width="1.8"/>
        <ellipse cx="26" cy="27" rx="10" ry="5.5" transform="rotate(-12 26 27)" fill="${c2}"/>
        <path d="M18 14c0-3 2-4 2-6M25 13c0-3 2-4 2-6" stroke="#C4B5A5" stroke-width="1.6" stroke-linecap="round"/>`;
    } else if (s === 'oden') {
      // Skewered oden (konjac triangle, daikon round, chikuwa)
      inner = `
        <path d="M11 38L37 10" stroke="${c3}" stroke-width="2.4" stroke-linecap="round"/>
        <polygon points="15,31 23,33 19,23" fill="#94A3B8" stroke="#475569" stroke-width="1.4" stroke-linejoin="round"/>
        <circle cx="25" cy="23" r="6" fill="${c1}" stroke="#B08968" stroke-width="1.5"/>
        <rect x="27" y="11" width="9" height="8" rx="3" transform="rotate(-45 31.5 15)" fill="${c2}" stroke="#8C5320" stroke-width="1.4"/>`;
    } else if (s === 'gingerbread') {
      // Cute gingerbread cookie man!
      inner = `
        <circle cx="24" cy="14" r="6.5" fill="${c1}" stroke="#7A441D" stroke-width="1.6"/>
        <path d="M13 22h22M18 22l-3 15M30 22l3 15" stroke="${c1}" stroke-width="6.5" stroke-linecap="round"/>
        <rect x="18" y="21" width="12" height="12" rx="4" fill="${c1}"/>
        <circle cx="21.5" cy="13" r="1.2" fill="${c2}"/><circle cx="26.5" cy="13" r="1.2" fill="${c2}"/>
        <circle cx="24" cy="24" r="1.5" fill="${c3}"/><circle cx="24" cy="29" r="1.5" fill="#52B788"/>`;
    } else if (s === 'mulledwine') {
      // Steaming mug of mulled wine with orange slice & cinnamon stick!
      inner = `
        <path d="M33 21h4a4 4 0 0 1 0 8h-4" stroke="#8C5320" stroke-width="2.6" fill="none"/>
        <rect x="12" y="16" width="22" height="22" rx="5" fill="#FFFDF8" stroke="#8C5320" stroke-width="1.8"/>
        <rect x="14" y="19" width="18" height="16" rx="3" fill="${c1}"/>
        <circle cx="19" cy="17" r="4.5" fill="${c2}" stroke="#D97706" stroke-width="1.2"/>
        <path d="M26 19l5-10" stroke="${c3}" stroke-width="2.8" stroke-linecap="round"/>`;
    } else if (s === 'eggnog') {
      // Creamy eggnog glass with whipped top & nutmeg!
      inner = `
        <path d="M14 17h20l-2.5 21a3 3 0 0 1-3 2.5h-9a3 3 0 0 1-3-2.5L14 17z" fill="${c1}" stroke="#B08968" stroke-width="1.8"/>
        <path d="M13 17c1-6 7-8 11-5 4-3 10-1 11 5z" fill="${c2}" stroke="#E5D9C8" stroke-width="1.4"/>
        <circle cx="21" cy="14" r="1" fill="${c3}"/><circle cx="25" cy="13" r="1" fill="${c3}"/><circle cx="28" cy="15" r="1" fill="${c3}"/>`;
    } else if (s === 'hotcocoa') {
      // Cozy mug of hot cocoa with toasted marshmallows!
      inner = `
        <path d="M33 21h4a4 4 0 0 1 0 8h-4" stroke="${c3}" stroke-width="2.6" fill="none"/>
        <rect x="12" y="17" width="22" height="21" rx="5" fill="${c3}" stroke="#9E1C1C" stroke-width="1.6"/>
        <ellipse cx="23" cy="18" rx="9" ry="3.5" fill="${c1}"/>
        <rect x="17" y="13" width="6" height="5" rx="2" fill="${c2}" stroke="#E5D9C8" stroke-width="1"/>
        <rect x="24" y="14" width="6" height="5" rx="2" fill="${c2}" stroke="#E5D9C8" stroke-width="1"/>`;
    } else if (s === 'wangzai') {
      // Iconic red Wangzai Milk tin can!
      inner = `
        <rect x="14" y="10" width="20" height="28" rx="4" fill="${c1}" stroke="#9E1C1C" stroke-width="1.8"/>
        <ellipse cx="24" cy="10" rx="10" ry="2.6" fill="#E2E8F0" stroke="#94A3B8" stroke-width="1.2"/>
        <circle cx="24" cy="22" r="6.8" fill="#FFE0C2" stroke="#1D1A17" stroke-width="1.2"/>
        <circle cx="21.5" cy="21" r="1.3" fill="#1D1A17"/><circle cx="26.5" cy="21" r="1.3" fill="#1D1A17"/>
        <path d="M21.5 25q2.5 2.2 5 0" stroke="#E63946" stroke-width="1.4" stroke-linecap="round"/>
        <rect x="17" y="31" width="14" height="3.5" rx="1.5" fill="${c2}"/>`;
    } else if (s === 'sp_superhero') {
      inner = `
        <path d="M14 14h18l6 22-14-5-14 5 4-22z" fill="#E63946" stroke="#9E1C1C" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M25 18l-4 7h4l-2 6 6-8h-4l2-5z" fill="#FFD43B"/>`;
    } else {
      // Sparkling trail emblem
      inner = `
        <path d="M10 34Q20 28 32 14" stroke="#9D7CE8" stroke-width="3" stroke-linecap="round" stroke-dasharray="4 4"/>
        <path d="M32 8l2 5.5 5.5 2-5.5 2-2 5.5-2-5.5-5.5-2 5.5-2z" fill="#FFE066" stroke="#C98A00" stroke-width="1.2"/>`;
    }

    return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" fill="none">${inner}</svg>`;
  }

  global.QIYU_SHOP_CATALOG = {
    FOODS,
    DRINKS,
    WINTER_FOODS,
    WINTER_DRINKS,
    WANGZAI_MILK,
    SPECIALS,
    DUDS,
    renderShopItemSvg,
  };
})(window);
