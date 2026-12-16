/**
 * 奇鱼成就礼盒 · T 币木质货架小卖部 · 背包拖拽投喂 · 海绵搓澡 · 轻养成系统 (v1.6.0)
 * 轻量 60fps 零卡顿，原生适配透明桌宠窗口 hit-test 与持久化存储
 */
(function (global) {
  const STORE_KEY = 'qiyu_rewards_state_v1';
  const SVG_TCOIN = '<svg width="13" height="13" viewBox="0 0 24 24" style="vertical-align:-2px;"><circle cx="12" cy="12" r="10.5" fill="#FFD43B" stroke="#C98A00" stroke-width="1.8"/><path d="M8.2 8.8h7.6M12 8.8v7.4" stroke="#8C5800" stroke-width="2.5" stroke-linecap="round"/></svg>';
  const SVG_GIFT = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/></svg>';
  const SVG_SPARKLE = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z"/></svg>';

  const QUEST_DEFS = [
    {
      id: 'tarot',
      title: '嘛哩嘛哩哄！神秘的占卜挑战',
      desc: '每次完成塔罗占卜计 1 次，集齐「星辰占卜师」整套装扮',
      stages: [
        { target: 5, unit: '次', acc: 'starBlush', name: '星星贴纸腮红', cat: '面饰' },
        { target: 20, unit: '次', acc: 'starHalo', name: '悬浮星月光环', cat: '头饰' },
        { target: 50, unit: '次', acc: 'starCape', name: '星月占卜披风', cat: '服饰' },
      ],
    },
    {
      id: 'sticks',
      title: '摇一摇！今日好运求签录',
      desc: '每次摇动灵签筒求签计 1 次，集齐「开运锦鲤神」整套装扮',
      stages: [
        { target: 5, unit: '次', acc: 'luckyKnot', name: '招财小红福结', cat: '颈饰' },
        { target: 15, unit: '次', acc: 'darumaHat', name: '开运达摩头套', cat: '头饰' },
        { target: 35, unit: '次', acc: 'koiHaori', name: '锦鲤祈福羽织', cat: '服饰' },
      ],
    },
    {
      id: 'chat',
      title: '话痨好朋友！奇鱼茶话会',
      desc: '每次发消息和奇鱼聊天计 1 条，集齐「法式咖啡师」全套',
      stages: [
        { target: 15, unit: '条', acc: 'baristaApron', name: '咖啡师半身围裙', cat: '服饰' },
        { target: 50, unit: '条', acc: 'roundGoldGlasses', name: '设计师金丝圆眼镜', cat: '面饰' },
        { target: 100, unit: '条', acc: 'beretHat', name: '焦糖画家贝雷帽', cat: '头饰' },
      ],
    },
    {
      id: 'jumprope',
      title: '动起来！跳绳健身达人',
      desc: '每次陪奇鱼玩一局跳绳计 1 次，集齐「运动冠军」全套',
      stages: [
        { target: 3, unit: '次', acc: 'sportHeadband', name: '元气运动发带', cat: '头饰' },
        { target: 10, unit: '次', acc: 'trackJacket', name: '复古运动外套', cat: '服饰' },
        { target: 20, unit: '次', acc: 'goldMedal', name: '冠军闪亮金牌', cat: '颈饰' },
      ],
    },
    {
      id: 'workshop',
      title: '奇鱼大裁缝！工坊设计师',
      desc: '每次绘制装扮并保存或发布计 1 件，集齐「高定设计师」全套',
      stages: [
        { target: 1, unit: '件', acc: 'tailorTape', name: '裁缝卷尺围脖', cat: '颈饰' },
        { target: 5, unit: '件', acc: 'micHeadset', name: '高定珍珠小礼帽', cat: '头饰' },
        { target: 10, unit: '件', acc: 'tweedJacket', name: '高定珍珠小香风外套', cat: '服饰' },
      ],
    },
    {
      id: 'focus',
      title: '效率拉满！自律打工人',
      desc: '每完成 1 条 Todo 或同步飞书提醒计 1 次，集齐「T46 霸总精英」全套',
      stages: [
        { target: 1, unit: '次', acc: 'vipBadge', name: 'T46 精英金边工牌', cat: '颈饰' },
        { target: 5, unit: '次', acc: 'bossSuit', name: '霸总双排扣小西装', cat: '服饰' },
        { target: 15, unit: '次', acc: 'angelHalo', name: '金色天使光环', cat: '头饰' },
      ],
    },
    {
      id: 'friends',
      title: '海洋小伙伴！奇遇 Friends 聚会',
      desc: '每次右键呼唤海洋朋友出场计 1 次，集齐「海洋小船长」全套',
      stages: [
        { target: 5, unit: '次', acc: 'piratePatch', name: '小海盗独眼罩', cat: '面饰' },
        { target: 20, unit: '次', acc: 'sailorSuit', name: '蓝白水手服', cat: '服饰' },
        { target: 50, unit: '次', acc: 'captainHat', name: '海洋金锚船长帽', cat: '头饰' },
      ],
    },
    {
      id: 'wuqiu',
      title: '飞吧乌球！弹力抛接大挑战',
      desc: '每次拖拽并甩飞乌球计 1 次，收获 T 币与奇鱼最爱零食',
      stages: [
        { target: 5, unit: '次', acc: null, coins: 80, name: '80 T币 零花钱', cat: 'T币' },
        { target: 15, unit: '次', acc: null, bagItem: 'f01', bagQty: 3, name: '厚切三文鱼刺身 ×3', cat: '美食' },
        { target: 40, unit: '次', acc: null, coins: 250, name: '250 T币 弹射奖金', cat: 'T币' },
      ],
    },
    {
      id: 'feeder',
      title: '小小美食家！奇鱼投喂品鉴师',
      desc: '每次从背包拖食物或饮品喂奇鱼计 1 次，赢取饮品与限定染色',
      stages: [
        { target: 3, unit: '次', acc: null, coins: 60, name: '60 T币 餐补', cat: 'T币' },
        { target: 12, unit: '次', acc: null, bagItem: 'd01', bagQty: 2, name: '黑糖珍珠鲜奶茶 ×2', cat: '饮品' },
        { target: 30, unit: '次', acc: null, bagItem: 'sp02', bagQty: 1, name: '染色药水 · 薄荷苏打绿', cat: '道具' },
      ],
    },
    {
      id: 'bath',
      title: '香喷喷！泡泡浴搓澡大师',
      desc: '每次用海绵把奇鱼搓干净计 1 次，收获 T 币与清爽好物',
      stages: [
        { target: 2, unit: '次', acc: null, coins: 60, name: '60 T币 澡堂补贴', cat: 'T币' },
        { target: 8, unit: '次', acc: null, bagItem: 'd11', bagQty: 2, name: '草莓麻薯波波冰 ×2', cat: '饮品' },
        { target: 20, unit: '次', acc: null, bagItem: 'sp03', bagQty: 1, name: '染色药水 · 海盐冰蓝', cat: '道具' },
      ],
    },
    {
      id: 'shopper',
      title: '小卖部常客！逛街剁手王',
      desc: '每次在小卖部购买商品或开盲盒计 1 次，返现 T 币与隐藏补给',
      stages: [
        { target: 3, unit: '次', acc: null, coins: 80, name: '80 T币 返现券', cat: 'T币' },
        { target: 10, unit: '次', acc: null, bagItem: 'wangzai_milk', bagQty: 1, name: '隐藏款 · 旺仔牛奶 ×1', cat: '隐藏饮品' },
        { target: 25, unit: '次', acc: null, coins: 300, name: '300 T币 尊享返利', cat: 'T币' },
      ],
    },
    {
      id: 'wordguess',
      title: '默契大考验！猜词小天才',
      desc: '每次和奇鱼玩「你猜我想啥」提交猜测计 1 次，赢取零食与 T 币',
      stages: [
        { target: 2, unit: '次', acc: null, coins: 70, name: '70 T币 脑力奖', cat: 'T币' },
        { target: 8, unit: '次', acc: null, bagItem: 'f05', bagQty: 2, name: '牛油果鳗鱼卷 ×2', cat: '美食' },
        { target: 20, unit: '次', acc: null, coins: 220, name: '220 T币 默契大奖', cat: 'T币' },
      ],
    },
    {
      id: 'petting',
      title: '好软好 Q！揉揉奇鱼大行动',
      desc: '每次摸摸奇鱼的头计 1 次，收获森林小熊装扮与 T 币',
      stages: [
        { target: 10, unit: '次', acc: 'sprout', name: '头顶小嫩芽', cat: '头饰' },
        { target: 30, unit: '次', acc: 'bearHoodie', name: '软萌小熊连帽卫衣', cat: '服饰' },
        { target: 80, unit: '次', acc: null, coins: 200, name: '200 T币 礼袋', cat: 'T币' },
      ],
    },
    {
      id: 'companion',
      title: '每日打卡！常驻桌面的好伙伴',
      desc: '每天打开奇鱼自动打卡计 1 天，集齐「云朵晚安」睡衣套与蛋糕帽',
      stages: [
        { target: 3, unit: '天', acc: 'sleepCap', name: '波点慵懒睡帽', cat: '头饰' },
        { target: 7, unit: '天', acc: 'cloudPajamas', name: '软乎乎云朵睡衣', cat: '服饰' },
        { target: 30, unit: '天', acc: 'cakeHat', name: '草莓小蛋糕帽', cat: '头饰' },
      ],
    },
    {
      id: 'stubborn',
      title: '不听劝！铁头抽签大冒险',
      desc: '求签被奇鱼拦住后仍坚持抽签计 1 次，解锁「叛逆小恶魔」双件套',
      stages: [
        { target: 1, unit: '次', acc: 'bandaid', name: '酷酷创可贴', cat: '面饰' },
        { target: 3, unit: '次', acc: 'devilHorns', name: '叛逆小恶魔角', cat: '头饰' },
      ],
    },
    {
      id: 'workout_total',
      title: '工位微运动！每天悄悄动一动',
      desc: '每完整跟练完成 1 次工位小运动计 1 次，领取丰厚 T 币健康补贴',
      stages: [
        { target: 1, unit: '次', acc: null, coins: 40, name: '40 T币 热身补贴', cat: 'T币' },
        { target: 5, unit: '次', acc: null, coins: 100, name: '100 T币 律动奖金', cat: 'T币' },
        { target: 20, unit: '次', acc: null, coins: 280, name: '280 T币 工位健身大奖', cat: 'T币' },
      ],
    },
    {
      id: 'workout_hard',
      title: '燃脂节奏王！高密律动挑战',
      desc: '在「燃脂」难度完整完成小运动计 1 次，赢取高额 T 币奖励',
      stages: [
        { target: 1, unit: '次', acc: null, coins: 60, name: '60 T币 燃脂首胜', cat: 'T币' },
        { target: 5, unit: '次', acc: null, coins: 160, name: '160 T币 节奏大师奖', cat: 'T币' },
        { target: 15, unit: '次', acc: null, coins: 350, name: '350 T币 终极燃脂奖', cat: 'T币' },
      ],
    },
    {
      id: 'workout_leg_raise',
      title: '悄悄抬腿！桌下隐形马甲线',
      desc: '完整跟练「悄悄抬腿」计 1 次，收获专属 T 币奖励',
      stages: [
        { target: 2, unit: '次', acc: null, coins: 40, name: '40 T币 抬腿津贴', cat: 'T币' },
        { target: 5, unit: '次', acc: null, coins: 100, name: '100 T币 抬腿达人奖', cat: 'T币' },
        { target: 15, unit: '次', acc: null, coins: 240, name: '240 T币 桌下卷王奖', cat: 'T币' },
      ],
    },
    {
      id: 'workout_seated_march',
      title: '工位小踏步！坐着也能走万步',
      desc: '完整跟练「工位小踏步」计 1 次，收获专属 T 币奖励',
      stages: [
        { target: 2, unit: '次', acc: null, coins: 40, name: '40 T币 踏步津贴', cat: 'T币' },
        { target: 5, unit: '次', acc: null, coins: 100, name: '100 T币 步数达人奖', cat: 'T币' },
        { target: 15, unit: '次', acc: null, coins: 240, name: '240 T币 暴走工位奖', cat: 'T币' },
      ],
    },
    {
      id: 'workout_leg_open_close',
      title: '腿开合大师！轻松告别久坐僵',
      desc: '完整跟练「腿开合」计 1 次，收获专属 T 币奖励',
      stages: [
        { target: 2, unit: '次', acc: null, coins: 40, name: '40 T币 开合津贴', cat: 'T币' },
        { target: 5, unit: '次', acc: null, coins: 100, name: '100 T币 舒展达人奖', cat: 'T币' },
        { target: 15, unit: '次', acc: null, coins: 240, name: '240 T币 轻盈大师奖', cat: 'T币' },
      ],
    },
    {
      id: 'workout_heel_raise',
      title: '踮脚尖达人！小腿循环小马达',
      desc: '完整跟练「踮脚尖」计 1 次，收获专属 T 币奖励',
      stages: [
        { target: 2, unit: '次', acc: null, coins: 40, name: '40 T币 踮脚津贴', cat: 'T币' },
        { target: 5, unit: '次', acc: null, coins: 100, name: '100 T币 芭蕾小腿奖', cat: 'T币' },
        { target: 15, unit: '次', acc: null, coins: 240, name: '240 T币 循环冠军奖', cat: 'T币' },
      ],
    },
    {
      id: 'workout_ankle_pump',
      title: "Let's 绷脚尖！脚踝泵血专家",
      desc: "完整跟练「Let's 绷脚尖」计 1 次，收获专属 T 币奖励",
      stages: [
        { target: 2, unit: '次', acc: null, coins: 40, name: '40 T币 绷脚津贴', cat: 'T币' },
        { target: 5, unit: '次', acc: null, coins: 100, name: '100 T币 踝泵达人奖', cat: 'T币' },
        { target: 15, unit: '次', acc: null, coins: 240, name: '240 T币 活力泵血奖', cat: 'T币' },
      ],
    },
    {
      id: 'workout_toe_grip',
      title: '脚趾抠地！社恐也能抠出大别墅',
      desc: '完整跟练「脚趾抠地」计 1 次，收获专属 T 币奖励',
      stages: [
        { target: 2, unit: '次', acc: null, coins: 40, name: '40 T币 抠地津贴', cat: 'T币' },
        { target: 5, unit: '次', acc: null, coins: 100, name: '100 T币 三室一厅奖', cat: 'T币' },
        { target: 15, unit: '次', acc: null, coins: 240, name: '240 T币 海景别墅奖', cat: 'T币' },
      ],
    },
    {
      id: 'workout_hand_open_close',
      title: '十指抓抓乐！告别鼠标手',
      desc: '完整跟练「十指抓抓乐」计 1 次，收获专属 T 币奖励',
      stages: [
        { target: 2, unit: '次', acc: null, coins: 40, name: '40 T币 护手津贴', cat: 'T币' },
        { target: 5, unit: '次', acc: null, coins: 100, name: '100 T币 灵巧手指奖', cat: 'T币' },
        { target: 15, unit: '次', acc: null, coins: 240, name: '240 T币 键盘飞手奖', cat: 'T币' },
      ],
    },
    {
      id: 'workout_back_open',
      title: '大鹏展翅！拯救打工人圆肩驼背',
      desc: '完整跟练「大鹏展翅」计 1 次，收获专属 T 币奖励',
      stages: [
        { target: 2, unit: '次', acc: null, coins: 40, name: '40 T币 开背津贴', cat: 'T币' },
        { target: 5, unit: '次', acc: null, coins: 100, name: '100 T币 挺拔体态奖', cat: 'T币' },
        { target: 15, unit: '次', acc: null, coins: 240, name: '240 T币 展翅高飞奖', cat: 'T币' },
      ],
    },
    {
      id: 'workout_kegel',
      title: '偷偷提肛！深藏不露的工位绝学',
      desc: '完整跟练「偷偷提肛」计 1 次，收获专属 T 币奖励',
      stages: [
        { target: 2, unit: '次', acc: null, coins: 50, name: '50 T币 隐秘津贴', cat: 'T币' },
        { target: 5, unit: '次', acc: null, coins: 120, name: '120 T币 深藏不露奖', cat: 'T币' },
        { target: 15, unit: '次', acc: null, coins: 280, name: '280 T币 工位绝学奖', cat: 'T币' },
      ],
    },
  ];

  function todayStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function daySeed(dateStr) {
    let h = 2166136261;
    for (let i = 0; i < dateStr.length; i++) {
      h ^= dateStr.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
  }

  function initQiYuRewards(ctxApi) {
    const { pet, canvas, say, saveState, syncWardrobeUI, openPanelById } = ctxApi;
    const catalog = global.QIYU_SHOP_CATALOG;
    if (!pet || !canvas || !catalog) return;
    const { FOODS, DRINKS, WINTER_FOODS = [], WINTER_DRINKS = [], WANGZAI_MILK, SPECIALS, DUDS = [], renderShopItemSvg } = catalog;
    const ALL_ITEMS = [...FOODS, ...DRINKS, ...WINTER_FOODS, ...WINTER_DRINKS, ...(WANGZAI_MILK ? [WANGZAI_MILK] : []), ...SPECIALS, ...DUDS];

    // ---- Load & Persist State ----
    let rState = {
      coins: 300,
      careEnabled: true,
      care: { happy: 84, hunger: 76, clean: 88, lastTick: Date.now() },
      counts: {},
      claimed: {}, // { 'tarot_0': true }
      unlockedAccs: [],
      unlockedActions: [],
      ownedSpecials: [],
      bag: [
        { id: 'f01', qty: 1 }, // Starter gift: 1 Salmon Sashimi!
        { id: 'f93', qty: 1 }, // Starter gift: 1 Super Sour Lime!
      ],
      bodyDye: null, // null | 'rainbow' | [c1, c2, c3]
      tastedFoods: {}, // { [itemId]: { count, reaction, lastTs } }
      diaryLogs: [],   // [{ date, tag, text }]
      lastLoginDate: '',
    };
    try {
      const saved = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
      if (saved && typeof saved === 'object') {
        rState = Object.assign(rState, saved);
        if (!rState.care) rState.care = { happy: 84, hunger: 76, clean: 88, lastTick: Date.now() };
        if (!rState.counts) rState.counts = {};
        if (!rState.claimed) rState.claimed = {};
        if (!rState.tastedFoods || typeof rState.tastedFoods !== 'object') rState.tastedFoods = {};
        if (!Array.isArray(rState.diaryLogs)) rState.diaryLogs = [];
        if (!saved.starter300V2) {
          rState.coins = Math.max(rState.coins || 0, 300);
          rState.starter300V2 = true;
          try { localStorage.setItem(STORE_KEY, JSON.stringify(rState)); } catch {}
        }
        if (!Array.isArray(rState.bag)) rState.bag = [];
        if (!Array.isArray(rState.unlockedAccs)) rState.unlockedAccs = [];
        if (!Array.isArray(rState.unlockedActions)) rState.unlockedActions = [];
        if (!Array.isArray(rState.ownedSpecials)) rState.ownedSpecials = [];
      }
    } catch {}

    function persist() {
      try { localStorage.setItem(STORE_KEY, JSON.stringify(rState)); } catch {}
    }

    // Always clear temporary 13:30 vendorApron on boot (restored only if 13:30 stall starts!)
    if (pet.accessories.vendorApron) {
      pet.accessories.vendorApron = false;
      if (typeof syncWardrobeUI === 'function') syncWardrobeUI();
      if (typeof saveState === 'function') saveState();
    }
    // Migrate owned sp19/sp20 perks into wearable Wardrobe chips
    if (rState.ownedSpecials.includes('sp19') && !rState.unlockedAccs.includes('vfxStarTrail')) rState.unlockedAccs.push('vfxStarTrail');
    if (rState.ownedSpecials.includes('sp20') && !rState.unlockedAccs.includes('vfxSakura')) rState.unlockedAccs.push('vfxSakura');

    // Retroactively backfill existing user progress (uploaded outfits, Feishu, todos, chat memories, jump rope!)
    (function backfillExistingProgress() {
      try {
        const customRaw = JSON.parse(localStorage.getItem('qiyu_custom_outfits_v1') || '[]');
        if (Array.isArray(customRaw) && customRaw.length > 0) {
          rState.counts.workshop = Math.max(rState.counts.workshop || 0, customRaw.length);
        }
      } catch {}
      try {
        const petSaved = JSON.parse(localStorage.getItem('qiyu_pet_state_v3') || '{}');
        if (petSaved && typeof petSaved === 'object') {
          let focusCnt = 0;
          if (petSaved.feishuCaldavUser && petSaved.feishuCaldavPass) focusCnt += 3;
          if (Array.isArray(petSaved.todos)) focusCnt += petSaved.todos.filter((t) => t && t.done).length;
          if (focusCnt > 0) rState.counts.focus = Math.max(rState.counts.focus || 0, focusCnt);
          if (Array.isArray(petSaved.userMemories) && petSaved.userMemories.length > 0) {
            rState.counts.chat = Math.max(rState.counts.chat || 0, petSaved.userMemories.length * 4);
          }
          if (petSaved.bestJumpRope > 0) {
            rState.counts.jumprope = Math.max(rState.counts.jumprope || 0, Math.max(1, Math.floor(petSaved.bestJumpRope / 5)));
          }
        }
      } catch {}
      if (!rState.counts.companion || rState.counts.companion < 1) rState.counts.companion = 1;
      try { localStorage.setItem(STORE_KEY, JSON.stringify(rState)); } catch {}
    })();

    // Restore body color / rainbow on boot
    if (rState.bodyDye === 'rainbow') {
      pet.setRainbowBody(true);
    } else if (Array.isArray(rState.bodyDye)) {
      pet.setBodyColor(rState.bodyDye[0], rState.bodyDye[1], rState.bodyDye[2]);
    }

    // Gentle offline care decay (never harsh or punishing!)
    const elapsedHrs = Math.max(0, (Date.now() - (rState.care.lastTick || Date.now())) / 3600000);
    if (elapsedHrs > 0.2) {
      rState.care.hunger = Math.max(35, Math.round(rState.care.hunger - elapsedHrs * 3.5));
      rState.care.clean = Math.max(30, Math.round(rState.care.clean - elapsedHrs * 2.5));
      rState.care.happy = Math.max(45, Math.round(rState.care.happy - elapsedHrs * 1.5));
      rState.care.lastTick = Date.now();
      persist();
    }

    // Track daily companion login
    const today = todayStr();
    if (rState.lastLoginDate !== today) {
      rState.lastLoginDate = today;
      rState.counts.companion = (rState.counts.companion || 0) + 1;
      persist();
    }

    // ---- Runtime Visual FX State (100% 60fps in main loop) ----
    let spongeMode = false;
    let sponge = { x: 180, y: 180, dragging: false, lastX: 180, lastY: 180, scrubAccum: 0 };
    let bathBubbles = [];
    let poppedCoins = [];
    let floatTexts = [];
    let perkVfxParticles = [];
    let eatFx = null;
    let lastCoinDropTs = 0;
    let activeDragEntry = null;
    let foodHoveringQiYu = false;
    let petHoveredForCare = false;
    let openQuestId = null;
    let activeBagCat = 'all';
    let pendingUnlock = null; // { questId, stageIdx, stage, questTitle }

    // ---- DOM Refs ----
    const panel = document.getElementById('panel-rewards');
    const microCareEl = document.getElementById('qiyu-micro-care');
    const unlockBubbleEl = document.getElementById('qiyu-unlock-bubble');
    const dragGhostEl = document.getElementById('qiyu-bag-drag-ghost');
    const qtyMaskEl = document.getElementById('qiyu-qty-mask');
    const chkCareBars = document.getElementById('chk-care-bars');

    if (chkCareBars) {
      chkCareBars.checked = rState.careEnabled !== false;
      chkCareBars.addEventListener('change', () => {
        rState.careEnabled = !!chkCareBars.checked;
        if (microCareEl) microCareEl.classList.toggle('hidden', !rState.careEnabled);
        persist();
      });
    }
    if (microCareEl) microCareEl.classList.toggle('hidden', rState.careEnabled === false);

    const MAX_COINS = 999999;
    function syncCareDom() {
      rState.coins = Math.max(0, Math.min(MAX_COINS, Math.round(rState.coins || 0)));
      rState.care.happy = Math.max(0, Math.min(100, Math.round(rState.care.happy)));
      rState.care.hunger = Math.max(0, Math.min(100, Math.round(rState.care.hunger)));
      rState.care.clean = Math.max(0, Math.min(100, Math.round(rState.care.clean)));
      const setBar = (id, v) => {
        const b = document.getElementById(`micro-bar-${id}`);
        const t = document.getElementById(`micro-val-${id}`);
        if (b) b.style.width = v + '%';
        if (t) t.textContent = v;
      };
      setBar('happy', rState.care.happy);
      setBar('hunger', rState.care.hunger);
      setBar('clean', rState.care.clean);
      const coinEl = document.getElementById('rewards-coin-count');
      if (coinEl) coinEl.textContent = rState.coins;
    }

    // ---- Gentle Happy T-Coin Drop (every interaction can pop a +10/+15 coin, 18s cooldown!) ----
    function maybeDropHappyTCoin(force = false) {
      if (rState.coins >= MAX_COINS) return;
      const now = Date.now();
      if (!force && now - lastCoinDropTs < 18000) return;
      if (!force && Math.random() > (rState.ownedSpecials.includes('sp18') ? 0.65 : 0.45)) return;
      lastCoinDropTs = now;
      const amount = rState.ownedSpecials.includes('sp18') ? 15 : 10;
      const dir = Math.random() > 0.5 ? 1 : -1;
      poppedCoins.push({
        x: pet.x + dir * 12,
        y: pet.y - 110 * pet.SCALE,
        vx: dir * (48 + Math.random() * 40),
        vy: -140 - Math.random() * 40,
        floorY: Math.min(window.innerHeight - 24, pet.y - 8),
        amount,
        spin: 0,
        life: 10.0, // Disappears in 10 seconds if uncollected!
      });
    }

    function spawnSakuraShower() {
      const cx = pet.x || window.innerWidth * 0.5;
      for (let i = 0; i < 28; i++) {
        perkVfxParticles.push({
          kind: 'sakura',
          x: cx + (Math.random() - 0.5) * 240,
          y: Math.max(0, pet.y - 240 * pet.SCALE) - Math.random() * 80,
          vx: -18 + Math.random() * 36,
          vy: 42 + Math.random() * 44,
          r: 4.5 + Math.random() * 3.5,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 3.8,
          color: i % 2 === 0 ? '#FFB3C6' : '#FF8FAB',
          life: 2.6 + Math.random() * 0.6,
          maxLife: 3.2,
        });
      }
    }

    function spawnStarTrail(x, y, burst = false) {
      const count = burst ? 20 : 1;
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = burst ? (24 + Math.random() * 52) : (8 + Math.random() * 18);
        perkVfxParticles.push({
          kind: 'star',
          x: x + (Math.random() - 0.5) * (burst ? 70 : 28),
          y: y + (Math.random() - 0.5) * (burst ? 60 : 24),
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - (burst ? 16 : 8),
          r: burst ? (5 + Math.random() * 5.5) : (4 + Math.random() * 3.5),
          rot: Math.random() * Math.PI,
          vrot: (Math.random() - 0.5) * 4,
          color: i % 2 === 0 ? '#FFE066' : '#B197FC',
          life: burst ? 1.4 : 0.75,
          maxLife: burst ? 1.4 : 0.75,
        });
      }
    }

    function spawnScrubBubble(x, y) {
      const rainbow = rState.ownedSpecials.includes('sp17');
      bathBubbles.push({
        x: x + (Math.random() - 0.5) * 24,
        y: y + (Math.random() - 0.5) * 18,
        r: 5 + Math.random() * 8.5,
        vy: -26 - Math.random() * 34,
        vx: (Math.random() - 0.5) * 22,
        hue: rainbow ? Math.floor(Math.random() * 360) : (195 + Math.random() * 42),
        life: 1.0,
      });
    }

    function triggerEatReaction(kind, itemColor) {
      if (typeof pet.setEatReaction === 'function') pet.setEatReaction(kind, 2.3);
      const head = typeof pet.getHeadWorldPos === 'function' ? pet.getHeadWorldPos() : { x: pet.x, y: pet.y - 120 * pet.SCALE };
      const particles = [];
      for (let i = 0; i < 12; i++) {
        const ang = -Math.PI * 0.15 - Math.random() * Math.PI * 0.7;
        const spd = 45 + Math.random() * 80;
        particles.push({
          x: head.x + (Math.random() - 0.5) * 26,
          y: head.y + 12 * pet.SCALE,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 18,
          r: 3 + Math.random() * 3.5,
          color: itemColor || '#FFD43B',
          life: 0.75 + Math.random() * 0.6,
          kind: i < 5 ? 'crumb' : kind,
        });
      }
      eatFx = { kind, timer: 2.3, maxTimer: 2.3, particles };
    }

    function pushDiaryLog(tag, text) {
      const now = new Date();
      const iso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      const dStr = `${now.getMonth() + 1}月${now.getDate()}日`;
      rState.diaryLogs.unshift({ iso, date: dStr, tag, text });
      if (rState.diaryLogs.length > 48) rState.diaryLogs.length = 48;
    }

    // ---- Achievement Tracking & Rainbow Gift Bubble ----
    function checkUnlocks(questId) {
      const q = QUEST_DEFS.find((x) => x.id === questId);
      if (!q) return;
      const cur = rState.counts[questId] || 0;
      for (let i = 0; i < q.stages.length; i++) {
        const key = `${questId}_${i}`;
        if (!rState.claimed[key] && cur >= q.stages[i].target) {
          pendingUnlock = { questId, stageIdx: i, stage: q.stages[i], questTitle: q.title };
          showRainbowUnlockBubble(pendingUnlock);
          break;
        }
      }
    }

    function showRainbowUnlockBubble(info) {
      if (!unlockBubbleEl) return;
      const desc = document.getElementById('unlock-bubble-desc');
      if (desc) desc.textContent = `「${info.questTitle}」阶段 ${info.stageIdx + 1} 达成，快来拆礼盒！`;
      unlockBubbleEl.classList.remove('hidden');
      pet.triggerJump();
    }

    function claimMilestone(questId, stageIdx, showWearPrompt = true) {
      const q = QUEST_DEFS.find((x) => x.id === questId);
      if (!q || !q.stages[stageIdx]) return false;
      const st = q.stages[stageIdx];
      const key = `${questId}_${stageIdx}`;
      if (rState.claimed[key]) return false;
      if ((rState.counts[questId] || 0) < st.target) return false;

      rState.claimed[key] = true;
      if (st.coins) rState.coins = Math.min(999999, (rState.coins || 0) + st.coins);
      if (st.acc && !rState.unlockedAccs.includes(st.acc)) {
        rState.unlockedAccs.push(st.acc);
      }
      if (st.bagItem) {
        const rewardItem = ALL_ITEMS.find((x) => x.id === st.bagItem);
        if (rewardItem) addBagItem(rewardItem, st.bagQty || 1);
      }
      rState.care.happy = Math.min(100, rState.care.happy + 15);
      persist();
      syncCareDom();
      pet.triggerJump();
      pet.jiggle(0.32);

      if (showWearPrompt && st.acc) {
        const toast = document.getElementById('rewards-claim-toast');
        const tTitle = document.getElementById('rewards-claim-title');
        const wearBtn = document.getElementById('rewards-claim-wear-btn');
        if (toast && tTitle && wearBtn) {
          tTitle.textContent = `已领取「${st.name}」`;
          wearBtn.dataset.acc = st.acc;
          toast.classList.remove('hidden');
        }
      } else if (st.bagItem) {
        say(`领到「${st.name}」啦！已经放进你的背包里咯～`, 3200, { force: true });
      } else if (st.coins) {
        say(`领到 ${st.coins} T币礼袋啦！快去小卖部逛逛～`, 3200, { force: true });
      }
      renderQuests();
      renderUnlockedWardrobeChips();
      return true;
    }

    const btnUnlockClaim = document.getElementById('unlock-bubble-claim');
    if (btnUnlockClaim) {
      btnUnlockClaim.addEventListener('click', (e) => {
        e.stopPropagation();
        if (unlockBubbleEl) unlockBubbleEl.classList.add('hidden');
        if (!pendingUnlock) return;
        const info = pendingUnlock;
        pendingUnlock = null;
        if (typeof openPanelById === 'function') openPanelById('panel-rewards');
        switchRewardsTab('quests');
        openQuestId = info.questId;
        claimMilestone(info.questId, info.stageIdx, true);
      });
    }
    const btnUnlockClose = document.getElementById('unlock-bubble-close');
    if (btnUnlockClose) {
      btnUnlockClose.addEventListener('click', (e) => {
        e.stopPropagation();
        if (unlockBubbleEl) unlockBubbleEl.classList.add('hidden');
      });
    }

    const wearClaimedBtn = document.getElementById('rewards-claim-wear-btn');
    if (wearClaimedBtn) {
      wearClaimedBtn.addEventListener('click', () => {
        const acc = wearClaimedBtn.dataset.acc;
        if (acc && acc in pet.accessories) {
          pet.accessories[acc] = true;
          pet.jiggle(0.24);
          if (typeof syncWardrobeUI === 'function') syncWardrobeUI();
          if (typeof saveState === 'function') saveState();
          say('穿上新奖励啦，是不是超好看！', 2800, { force: true });
        }
        const toast = document.getElementById('rewards-claim-toast');
        if (toast) toast.classList.add('hidden');
      });
    }

    global.__qiyuTrackAchievement = function (key, delta = 1) {
      if (!key) return;
      rState.counts[key] = (rState.counts[key] || 0) + delta;
      if (key === 'petting') {
        rState.care.happy = Math.min(100, rState.care.happy + 4);
      } else if (key === 'jumprope') {
        rState.care.happy = Math.min(100, rState.care.happy + 10);
        rState.care.clean = Math.max(25, rState.care.clean - 8);
      } else {
        rState.care.happy = Math.min(100, rState.care.happy + 3);
      }
      // Any interaction with QiYu has a gentle chance to pop a +10/+15 T-Coin!
      maybeDropHappyTCoin(false);
      persist();
      syncCareDom();
      checkUnlocks(key);
      if (panel && !panel.classList.contains('hidden')) renderQuests();
    };

    // ---- Render Quests Tab ----
    function computePiecewisePct(current, stages) {
      const n = stages.length;
      if (n <= 1) return current >= stages[0].target ? 100 : 0;
      if (current <= stages[0].target) return 0;
      const segPct = 100 / (n - 1);
      for (let i = 1; i < n; i++) {
        const prevT = stages[i - 1].target, curT = stages[i].target;
        if (current <= curT) {
          return Math.round(((i - 1) + Math.max(0, Math.min(1, (current - prevT) / Math.max(1, curT - prevT)))) * segPct);
        }
      }
      return 100;
    }

    const QUEST_ICONS = {
      tarot: { bg: '#F3ECFF', fg: '#7950F2', svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/><circle cx="17" cy="6" r="1.2" fill="currentColor"/></svg>' },
      sticks: { bg: '#FFF0ED', fg: '#D9483B', svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="9" width="10" height="12" rx="2"/><path d="M9 9V4M12 9V3M15 9V5"/></svg>' },
      chat: { bg: '#FFF3EB', fg: '#E25A2B', svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>' },
      jumprope: { bg: '#EBFBEE', fg: '#2F9E44', svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M6 4h12v6a6 6 0 0 1-12 0V4z"/><path d="M12 16v5M8 21h8"/></svg>' },
      workshop: { bg: '#FFF0F6', fg: '#D6336C', svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" y1="4" x2="8.12" y2="15.88"/><line x1="14.47" y1="14.48" x2="20" y2="20"/><line x1="8.12" y1="8.12" x2="12" y2="12"/></svg>' },
      focus: { bg: '#E7F5FF', fg: '#1C7ED6', svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>' },
      friends: { bg: '#E7F5FF', fg: '#1971C2', svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M3 20v-1a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v1"/><circle cx="17" cy="9" r="2.5"/><path d="M17 14a4 4 0 0 1 4 4v2"/></svg>' },
      wuqiu: { bg: '#E3FAFC', fg: '#0C8599', svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="11" r="6"/><path d="M8 17c-1 2-1 3 0 4M12 17v4M16 17c1 2 1 3 0 4"/><path d="M16 4l4-1-1 4"/></svg>' },
      feeder: { bg: '#FFF4E6', fg: '#D9480F', svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/><line x1="6" y1="2" x2="6" y2="4"/><line x1="10" y1="2" x2="10" y2="4"/><line x1="14" y1="2" x2="14" y2="4"/></svg>' },
      bath: { bg: '#E7F5FF', fg: '#15AABF', svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="14" r="4"/><circle cx="16" cy="9" r="3"/><circle cx="16" cy="17" r="2"/><circle cx="10" cy="6" r="1.8"/></svg>' },
      shopper: { bg: '#FFF9DB', fg: '#C97A00', svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>' },
      wordguess: { bg: '#F3F0FF', fg: '#6741D9', svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 0 1 4.8.9c0 1.6-2.3 2.1-2.3 3.4"/><circle cx="12" cy="17.2" r="0.8" fill="currentColor"/></svg>' },
      petting: { bg: '#FFF0F6', fg: '#F06595', svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>' },
      companion: { bg: '#FFF9DB', fg: '#E67700', svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>' },
      stubborn: { bg: '#FFF4E6', fg: '#E8590C', svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>' },
    };

    function renderQuests() {
      const wrap = document.getElementById('rewards-quest-list');
      if (!wrap) return;
      wrap.innerHTML = '';
      const sorted = [...QUEST_DEFS].sort((a, b) => {
        const aDone = a.stages.every((_, i) => !!rState.claimed[`${a.id}_${i}`]) ? 1 : 0;
        const bDone = b.stages.every((_, i) => !!rState.claimed[`${b.id}_${i}`]) ? 1 : 0;
        return aDone - bDone;
      });

      sorted.forEach((q) => {
        const cur = rState.counts[q.id] || 0;
        const allDone = q.stages.every((_, i) => !!rState.claimed[`${q.id}_${i}`]);
        const hasClaimable = q.stages.some((st, i) => !rState.claimed[`${q.id}_${i}`] && cur >= st.target);
        const nextStage = q.stages.find((st, i) => !rState.claimed[`${q.id}_${i}`]) || q.stages[q.stages.length - 1];
        const miniPct = allDone ? 100 : Math.min(100, Math.round((cur / Math.max(1, nextStage.target)) * 100));
        const isOpen = openQuestId === q.id;
        const pct = computePiecewisePct(cur, q.stages);
        const qIco = QUEST_ICONS[q.id] || { bg: '#FFF3EB', fg: '#E25A2B', svg: SVG_SPARKLE };

        const card = document.createElement('div');
        card.className = 'rw-quest-card' + (isOpen ? ' open' : '') + (allDone ? ' all-done' : '');
        card.innerHTML = `
          <div class="rw-quest-head">
            <div class="rw-quest-ico" style="background:${qIco.bg};color:${qIco.fg};">${qIco.svg}</div>
            <div class="rw-quest-meta">
              <div class="rw-quest-title">${q.title}</div>
              <div class="rw-quest-desc">${q.desc}</div>
              <div class="rw-mini-bar"><div class="rw-mini-fill" style="width:${miniPct}%"></div></div>
            </div>
            <span class="rw-badge ${hasClaimable ? 'claimable' : ''}">${allDone ? '已完成' : (hasClaimable ? '可领取' : `${cur}/${nextStage.target}`)}</span>
          </div>
          <div class="rw-quest-body">
            <div class="rw-track-wrap">
              <div class="rw-line-bg" style="${q.stages.length === 2 ? 'left:25%;right:25%;' : ''}">
                <div class="rw-line-fill" style="width:${pct}%"></div>
              </div>
              <div class="rw-nodes" style="${q.stages.length === 2 ? 'justify-content:space-around;' : ''}">
                ${q.stages.map((st, idx) => {
                  const isClaimed = !!rState.claimed[`${q.id}_${idx}`];
                  const canClaim = !isClaimed && cur >= st.target;
                  return `
                    <div class="rw-node">
                      <div class="rw-tip">${st.cat}：${st.name}${canClaim ? '（点击领取）' : ''}</div>
                      <button type="button" class="rw-gift-btn ${isClaimed ? 'claimed' : ''} ${canClaim ? 'ready' : ''}" data-qid="${q.id}" data-sidx="${idx}">${st.coins ? SVG_TCOIN : SVG_GIFT}</button>
                      <div class="rw-count ${isClaimed ? 'done' : ''}">${st.target}${st.unit}</div>
                    </div>`;
                }).join('')}
              </div>
            </div>
          </div>
        `;
        card.querySelector('.rw-quest-head').addEventListener('click', () => {
          openQuestId = isOpen ? null : q.id;
          renderQuests();
        });
        card.querySelectorAll('.rw-gift-btn').forEach((btn) => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const qid = btn.dataset.qid;
            const sidx = Number(btn.dataset.sidx);
            if (!claimMilestone(qid, sidx, true)) {
              const st = q.stages[sidx];
              if (rState.claimed[`${qid}_${sidx}`] && st.acc) {
                pet.accessories[st.acc] = !pet.accessories[st.acc];
                if (typeof syncWardrobeUI === 'function') syncWardrobeUI();
                if (typeof saveState === 'function') saveState();
                say(pet.accessories[st.acc] ? `穿上了「${st.name}」～` : `脱下了「${st.name}」～`, 2000);
              }
            }
          });
        });
        wrap.appendChild(card);
      });
    }

    // ---- Render Wooden Shelf Daily Shop + Blind Boxes + In-Panel Confirm Picker ----
    let qtyItem = null, qtyVal = 1, qtyBlindHandler = null;
    function openQtyPicker(item) {
      qtyItem = item;
      qtyBlindHandler = null;
      qtyVal = 1;
      const singleOnly = item.type === 'special' && item.kind !== 'dye';
      const stepper = document.getElementById('qiyu-qty-stepper');
      if (stepper) stepper.classList.toggle('hidden', singleOnly);
      document.getElementById('qiyu-qty-art').innerHTML = renderShopItemSvg(item, 52);
      document.getElementById('qiyu-qty-name').textContent = item.name;
      syncQtyModal();
      if (qtyMaskEl) qtyMaskEl.classList.remove('hidden');
    }
    function openBlindConfirm(kind, svgHtml, name, price, onConfirm) {
      qtyItem = { name, price };
      qtyBlindHandler = onConfirm;
      qtyVal = 1;
      const stepper = document.getElementById('qiyu-qty-stepper');
      if (stepper) stepper.classList.add('hidden');
      document.getElementById('qiyu-qty-art').innerHTML = svgHtml;
      document.getElementById('qiyu-qty-name').textContent = `确认开启「${name}」？`;
      document.getElementById('qiyu-qty-confirm').innerHTML = `${SVG_TCOIN} ${price} 确认开盒`;
      if (qtyMaskEl) qtyMaskEl.classList.remove('hidden');
    }
    function syncQtyModal() {
      if (!qtyItem) return;
      document.getElementById('qiyu-qty-val').textContent = qtyVal;
      document.getElementById('qiyu-qty-confirm').innerHTML = `${SVG_TCOIN} ${qtyItem.price * qtyVal} 确认购入`;
    }
    const qMinus = document.getElementById('qiyu-qty-minus');
    const qPlus = document.getElementById('qiyu-qty-plus');
    const qCancel = document.getElementById('qiyu-qty-cancel');
    const qConfirm = document.getElementById('qiyu-qty-confirm');
    if (qMinus) qMinus.addEventListener('click', () => { qtyVal = Math.max(1, qtyVal - 1); syncQtyModal(); });
    if (qPlus) qPlus.addEventListener('click', () => { qtyVal = Math.min(20, qtyVal + 1); syncQtyModal(); });
    if (qCancel) qCancel.addEventListener('click', () => { if (qtyMaskEl) qtyMaskEl.classList.add('hidden'); qtyItem = null; qtyBlindHandler = null; });
    if (qConfirm) qConfirm.addEventListener('click', () => {
      if (!qtyItem) return;
      const it = qtyItem, cnt = qtyVal, blindFn = qtyBlindHandler;
      if (qtyMaskEl) qtyMaskEl.classList.add('hidden');
      qtyItem = null;
      qtyBlindHandler = null;
      if (blindFn) blindFn();
      else executeBuy(it, cnt);
    });

    function addBagItem(item, count = 1) {
      const ex = rState.bag.find((b) => b.id === item.id);
      if (ex) ex.qty += count;
      else rState.bag.unshift({ id: item.id, qty: count });
      persist();
      renderBag();
    }

    function executeBuy(item, count = 1) {
      const total = item.price * count;
      if (rState.coins < total) {
        say(`需要 ${total} T币哦，多陪奇鱼互动攒 T币吧～`, 2600, { force: true });
        return;
      }
      rState.coins -= total;
      global.__qiyuTrackAchievement('shopper', 1);
      if (item.type === 'special' && item.kind !== 'dye') {
        if (!rState.ownedSpecials.includes(item.id)) rState.ownedSpecials.push(item.id);
        if (item.id === 'sp20') spawnSakuraShower();
        if (item.id === 'sp19') spawnStarTrail(pet.x, pet.y - 90 * pet.SCALE, true);
        if (item.acc) {
          if (!rState.unlockedAccs.includes(item.acc)) rState.unlockedAccs.push(item.acc);
          pet.accessories[item.acc] = true;
          if (typeof syncWardrobeUI === 'function') syncWardrobeUI();
          if (typeof saveState === 'function') saveState();
          renderUnlockedWardrobeChips();
        }
        if (item.action) {
          if (!rState.unlockedActions.includes(item.action)) rState.unlockedActions.push(item.action);
          pet.triggerSsrAction(item.action, 5.5);
          renderBag();
        }
        say(`兑换成功！「${item.name}」已收入囊中！`, 3000, { force: true });
      } else {
        addBagItem(item, count);
        say(`已购入 ${count} 份「${item.name}」放进背包啦～`, 2400);
      }
      persist();
      syncCareDom();
      renderShop();
    }

    let bellDropTimer = null;
    let bellTickTimer = null;

    function renderShop() {
      const wrap = document.getElementById('rewards-shelf-wrap');
      if (!wrap) return;
      const seed = daySeed(todayStr());
      const curMonth = new Date().getMonth() + 1;
      const isWinter = curMonth === 11 || curMonth === 12 || curMonth <= 2;
      const food3 = (isWinter && WINTER_FOODS.length && (seed % 2 === 0 || curMonth === 12))
        ? WINTER_FOODS[seed % WINTER_FOODS.length]
        : FOODS[(seed + 67) % FOODS.length];
      const dailyFoods = [
        FOODS[seed % FOODS.length],
        FOODS[(seed + 31) % FOODS.length],
        food3,
      ];
      const dailyDrink = (isWinter && WINTER_DRINKS.length && (seed % 2 === 1 || curMonth === 12))
        ? WINTER_DRINKS[(seed + 2) % WINTER_DRINKS.length]
        : DRINKS[(seed + 11) % DRINKS.length];
      const hasSpecial = (seed % 3 !== 2);
      const dailySpecial = hasSpecial ? SPECIALS[seed % SPECIALS.length] : null;
      const canTrySpecial = !!dailySpecial;
      const isSpTryActive = (sp) => {
        if (!sp) return false;
        if (sp.kind === 'dye') return sp.rainbow ? !!pet.rainbowBody : (!!sp.dye && !pet.rainbowBody && window.__qiyuPreviewDyeId === sp.id);
        if (sp.kind === 'friends') return window.__qiyuFriendsPreviewOutfit === sp.acc;
        if (sp.acc) return !!pet.accessories[sp.acc];
        return false;
      };
      const spTryLabel = !dailySpecial ? '' : (dailySpecial.action || dailySpecial.kind === 'perk' ? '预览' : (isSpTryActive(dailySpecial) ? '脱下' : '试穿'));

      const SVG_SNACK_BOX = '<svg width="46" height="46" viewBox="0 0 48 48" fill="none"><rect x="10" y="15" width="28" height="24" rx="5" fill="#FFE0B5" stroke="#C97A2B" stroke-width="2"/><path d="M8 15h32v5H8z" fill="#F4A236" stroke="#C97A2B" stroke-width="1.8" stroke-linejoin="round"/><path d="M24 15v24" stroke="#C97A2B" stroke-width="1.8"/><text x="24" y="32" text-anchor="middle" font-size="13" font-weight="900" fill="#8C4A0B">?</text></svg>';
      const SVG_RARE_BOX = '<svg width="46" height="46" viewBox="0 0 48 48" fill="none"><rect x="10" y="15" width="28" height="24" rx="5" fill="#E8DCFF" stroke="#7B52C7" stroke-width="2"/><path d="M8 15h32v5H8z" fill="#B197FC" stroke="#7B52C7" stroke-width="1.8" stroke-linejoin="round"/><path d="M24 15v24" stroke="#7B52C7" stroke-width="1.8"/><path d="M24 7l1.8 4.4L30 13l-4.2 1.6L24 19l-1.8-4.4L18 13l4.2-1.6z" fill="#FFD43B" stroke="#C98A00" stroke-width="1.2"/></svg>';
      const SVG_BELL = '<svg width="22" height="22" viewBox="0 0 28 28" fill="none"><path d="M14 4v2" stroke="#9C5C00" stroke-width="2" stroke-linecap="round"/><path d="M14 6c-4.5 0-7.5 3.4-7.5 8.5 0 2.5-1.2 4-2 5h19c-.8-1-2-2.5-2-5C21.5 9.4 18.5 6 14 6z" fill="#FFD43B" stroke="#B57600" stroke-width="1.8" stroke-linejoin="round"/><path d="M11 20a3 3 0 0 0 6 0" fill="#E67700" stroke="#9C5C00" stroke-width="1.4"/><ellipse cx="11.5" cy="11.5" rx="1.6" ry="3.2" transform="rotate(14 11.5 11.5)" fill="#FFF9DB" opacity="0.8"/></svg>';

      wrap.innerHTML = `
        <div class="rw-storefront">
          <div class="rw-awning" style="justify-content:flex-end;position:relative;overflow:visible;">
            <div class="rw-pull-wrap" id="rw-bell-pull" title="按住往下拉绳子试试～">
              <div class="rw-pull-string" id="rw-bell-string"></div>
              <div class="rw-pull-bell" id="rw-bell-icon">${SVG_BELL}</div>
            </div>
            <span class="rw-awning-tag" style="font-size:10px;">每日零点上新</span>
          </div>
          <div id="rw-bell-slot"></div>
          <div class="rw-shelf-tier">
            <div class="rw-shelf-lbl"><span>今日美食</span><span>点击入背包</span></div>
            <div class="rw-shelf-row">
              ${dailyFoods.map((f) => `<div class="rw-prod" data-buy="${f.id}">${renderShopItemSvg(f, 44)}<div class="rw-prod-name">${f.name.replace('冬日限定 · ', '')}</div>${f.winter ? '<span class="rw-winter-tag">冬日限定</span>' : ''}</div>`).join('')}
            </div>
            <div class="rw-plank">${dailyFoods.map((f) => `<span class="rw-ptag" title="T币">${SVG_TCOIN} ${f.price}</span>`).join('')}</div>
          </div>

          <div class="rw-shelf-tier">
            <div class="rw-shelf-lbl"><span>饮品与盲盒</span><span>赌一发入魂</span></div>
            <div class="rw-shelf-row">
              <div class="rw-prod" data-buy="${dailyDrink.id}">${renderShopItemSvg(dailyDrink, 44)}<div class="rw-prod-name">${dailyDrink.name.replace('冬日限定 · ', '')}</div>${dailyDrink.winter ? '<span class="rw-winter-tag">冬日限定</span>' : ''}</div>
              <div class="rw-prod" data-blind="snack">${SVG_SNACK_BOX}<div class="rw-prod-name">美食盲盒</div></div>
              <div class="rw-prod" data-blind="rare">${SVG_RARE_BOX}<div class="rw-prod-name">豪赌盲盒</div></div>
            </div>
            <div class="rw-plank">
              <span class="rw-ptag" title="T币">${SVG_TCOIN} ${dailyDrink.price}</span>
              <span class="rw-ptag" title="T币">${SVG_TCOIN} 35</span>
              <span class="rw-ptag" title="T币">${SVG_TCOIN} 500</span>
            </div>
          </div>

          <div class="rw-shelf-tier">
            <div class="rw-shelf-lbl"><span>特别柜台</span><span>支持先试穿</span></div>
            ${dailySpecial ? `
              <div class="rw-special-box">
                <div style="display:flex;align-items:center;gap:9px;min-width:0;flex:1;">
                  <div style="flex-shrink:0;">${renderShopItemSvg(dailySpecial, 44)}</div>
                  <div style="min-width:0;">
                    <div class="rw-prod-name" style="text-align:left;font-size:12px;">${dailySpecial.name}</div>
                    <div style="font-size:10.5px;color:var(--ink-muted);line-height:1.35;margin-top:2px;">${dailySpecial.desc}</div>
                  </div>
                </div>
                <div style="display:flex;flex-direction:column;gap:4px;flex-shrink:0;">
                  ${canTrySpecial ? `<button type="button" class="rw-try-btn" data-try-sp="${dailySpecial.id}" style="${isSpTryActive(dailySpecial) ? 'background:#1D1A17;color:#fff;border-color:#1D1A17;' : ''}">${spTryLabel}</button>` : ''}
                  <button type="button" class="rw-buy-btn" data-buy="${dailySpecial.id}" title="T币">${SVG_TCOIN} ${dailySpecial.price}</button>
                </div>
              </div>
            ` : '<div style="text-align:center;padding:12px 6px;font-size:11.5px;color:#8F7152;">今日特别柜台空着，明天再来碰运气吧～</div>'}
            <div class="rw-plank"><span></span><span></span><span></span></div>
          </div>
        </div>
      `;

      wrap.querySelectorAll('[data-buy]').forEach((el) => {
        el.addEventListener('click', () => {
          const it = ALL_ITEMS.find((x) => x.id === el.dataset.buy);
          if (it) openQtyPicker(it);
        });
      });

      // Secret Physical Pull-Cord Bell (DRAG DOWN >= 22px to pull! NOT click!) -> Drops Hidden Wangzai Milk (50 coins, buy!)
      const bellPull = document.getElementById('rw-bell-pull');
      const bellStr = document.getElementById('rw-bell-string');
      const bellIco = document.getElementById('rw-bell-icon');
      const bellSlot = document.getElementById('rw-bell-slot');
      if (bellPull && bellStr && bellIco && bellSlot && WANGZAI_MILK) {
        const triggerBellDrop = () => {
          bellIco.classList.remove('ring');
          void bellIco.offsetWidth;
          bellIco.classList.add('ring');
          clearTimeout(bellDropTimer);
          clearInterval(bellTickTimer);
          const today = todayStr();
          if (rState.wangzaiDoneDate === today) {
            bellSlot.innerHTML = '<div class="rw-bell-drop" style="justify-content:center;font-size:11.5px;font-weight:800;color:#8C5800;">叮铃～ 今天的旺仔牛奶已经收起来啦，明天再来吧！</div>';
            bellDropTimer = setTimeout(() => {
              const box = bellSlot.querySelector('.rw-bell-drop');
              if (box) box.classList.add('retract');
              setTimeout(() => { if (bellSlot) bellSlot.innerHTML = ''; }, 240);
            }, 2400);
            return;
          }
          let secsLeft = 10;
          bellSlot.innerHTML = `
            <div class="rw-bell-drop" id="rw-wangzai-card">
              <div style="display:flex;align-items:center;gap:8px;min-width:0;">
                ${renderShopItemSvg(WANGZAI_MILK, 40)}
                <div>
                  <div style="font-size:12px;font-weight:900;color:#C92A2A;">隐藏款 · 旺仔牛奶</div>
                  <div style="font-size:10px;color:#8C5800;">奇鱼超爱！每天限 1 瓶 · <span id="rw-wz-sec">10</span>s 后缩回</div>
                </div>
              </div>
              <button type="button" class="rw-buy-btn" id="rw-wz-buy" title="T币">${SVG_TCOIN} 50</button>
            </div>`;
          const retractMissed = () => {
            clearInterval(bellTickTimer);
            rState.wangzaiDoneDate = today;
            persist();
            const card = document.getElementById('rw-wangzai-card');
            if (card) card.classList.add('retract');
            setTimeout(() => { if (bellSlot) bellSlot.innerHTML = ''; }, 240);
          };
          bellTickTimer = setInterval(() => {
            secsLeft--;
            const secEl = document.getElementById('rw-wz-sec');
            if (secEl) secEl.textContent = Math.max(0, secsLeft);
            if (secsLeft <= 0) retractMissed();
          }, 1000);
          const wzBuyBtn = document.getElementById('rw-wz-buy');
          if (wzBuyBtn) {
            wzBuyBtn.addEventListener('click', () => {
              clearTimeout(bellDropTimer);
              clearInterval(bellTickTimer);
              // Direct purchase confirmation (NOT blind-box open!)
              qtyItem = WANGZAI_MILK;
              qtyVal = 1;
              qtyBlindHandler = () => {
                if (rState.coins < 50) {
                  say('需要 50 T币才能买旺仔牛奶哦～', 2400, { force: true });
                  return;
                }
                rState.coins -= 50;
              global.__qiyuTrackAchievement('shopper', 1);
                rState.wangzaiDoneDate = today;
                addBagItem(WANGZAI_MILK, 1);
                persist();
                syncCareDom();
                if (bellSlot) bellSlot.innerHTML = '';
                say('买到隐藏款「旺仔牛奶」放进背包啦！快拖给奇鱼喝～', 3200, { force: true });
              };
              const stepper = document.getElementById('qiyu-qty-stepper');
              if (stepper) stepper.classList.add('hidden');
              document.getElementById('qiyu-qty-art').innerHTML = renderShopItemSvg(WANGZAI_MILK, 52);
              document.getElementById('qiyu-qty-name').textContent = '隐藏款 · 旺仔牛奶（限购 1 瓶）';
              document.getElementById('qiyu-qty-confirm').innerHTML = `${SVG_TCOIN} 50 确认购入`;
              if (qtyMaskEl) qtyMaskEl.classList.remove('hidden');
            });
          }
        };

        let pullStartY = null;
        let pulledEnough = false;
        bellPull.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          e.stopPropagation();
          pullStartY = e.clientY;
          pulledEnough = false;
          bellPull.classList.add('dragging');
          if (bellPull.setPointerCapture) try { bellPull.setPointerCapture(e.pointerId); } catch {}
        });
        bellPull.addEventListener('pointermove', (e) => {
          if (pullStartY === null) return;
          const dy = Math.max(0, Math.min(38, e.clientY - pullStartY));
          bellStr.style.height = `${16 + dy}px`;
          if (dy >= 22) pulledEnough = true;
        });
        const finishPull = () => {
          if (pullStartY === null) return;
          pullStartY = null;
          bellPull.classList.remove('dragging');
          bellStr.style.height = '16px';
          if (pulledEnough) {
            triggerBellDrop();
          } else {
            // Gentle wiggle hint if clicked without pulling down!
            bellIco.classList.remove('ring');
            void bellIco.offsetWidth;
            bellIco.classList.add('ring');
          }
        };
        bellPull.addEventListener('pointerup', finishPull);
        bellPull.addEventListener('pointercancel', finishPull);
      }

      wrap.querySelectorAll('[data-try-sp]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const sp = SPECIALS.find((x) => x.id === btn.dataset.trySp);
          if (!sp) return;
          if (sp.kind === 'dye') {
            if (sp.rainbow) {
              const next = !pet.rainbowBody;
              pet.setRainbowBody(next);
              window.__qiyuPreviewDyeId = next ? sp.id : null;
              say(next ? '炫光彩虹模式开启！全身都在流动发光～' : '已还原原色～', 2400);
            } else if (sp.dye) {
              if (!pet.rainbowBody && window.__qiyuPreviewDyeId === sp.id) {
                pet.setBodyColor(null);
                window.__qiyuPreviewDyeId = null;
                say('已还原原色～', 2000);
              } else {
                pet.setRainbowBody(false);
                pet.setBodyColor(sp.dye[0], sp.dye[1], sp.dye[2]);
                window.__qiyuPreviewDyeId = sp.id;
                say(`正在试穿「${sp.name}」，再点一次可还原～`, 2400);
              }
            } else {
              pet.setRainbowBody(false);
              pet.setBodyColor(null);
              window.__qiyuPreviewDyeId = null;
              say('已还原经典暖橘原色～', 2000);
            }
            pet.jiggle(0.24);
          } else if (sp.kind === 'friends') {
            if (typeof window.__qiyuPreviewFriendsOutfit === 'function') {
              const on = window.__qiyuPreviewFriendsOutfit(sp.acc);
              say(on ? `全员集结预览「${sp.name}」！再点一次收起～` : 'Friends 伙伴们先回家休息啦～', 2600);
            }
          } else if (sp.acc) {
            const next = !pet.accessories[sp.acc];
            pet.accessories[sp.acc] = next;
            pet.jiggle(0.24);
            say(next ? `正在试穿「${sp.name}」～` : `已脱下「${sp.name}」～`, 2200);
          } else if (sp.action) {
            pet.triggerSsrAction(sp.action, 4.5);
            say(`预览 SSR 动作「${sp.name}」！`, 2400);
          } else if (sp.kind === 'perk') {
            if (sp.id === 'sp17') {
              for (let i = 0; i < 16; i++) {
                bathBubbles.push({
                  x: pet.x + (Math.random() - 0.5) * 100,
                  y: pet.y - 60 - Math.random() * 80,
                  r: 6 + Math.random() * 9,
                  vy: -32 - Math.random() * 34,
                  vx: (Math.random() - 0.5) * 32,
                  hue: Math.floor(Math.random() * 360),
                  life: 1.4,
                });
              }
              say('预览：彩虹流光大泡泡！', 2200);
            } else if (sp.id === 'sp18') {
              spawnPoppedTCoin(20);
              say('预览：四叶草幸运大额金币掉落！', 2200);
            } else if (sp.id === 'sp19') {
              spawnStarTrail(pet.x, pet.y - 90 * pet.SCALE, true);
              say('预览：星光泡泡拖尾（衣橱佩戴后，甩动/扔起/弹跳奇鱼时触发）！', 2600);
            } else if (sp.id === 'sp20') {
              spawnSakuraShower();
              say('预览：樱花花瓣飘落（衣橱佩戴后，甩动/扔起/弹跳奇鱼时触发）！', 2600);
            } else {
              pet.triggerJump();
              if (typeof pet.spawnConfetti === 'function') pet.spawnConfetti(28);
              say(`预览特效「${sp.name}」！`, 2200);
            }
          }
          renderShop();
        });
      });

      wrap.querySelectorAll('[data-blind]').forEach((el) => {
        el.addEventListener('click', () => {
          const kind = el.dataset.blind;
          const price = kind === 'snack' ? 35 : 500;
          const bName = kind === 'snack' ? '美食盲盒' : '豪赌盲盒';
          const bSvg = kind === 'snack' ? SVG_SNACK_BOX : SVG_RARE_BOX;
          openBlindConfirm(kind, bSvg, bName, price, () => {
            if (rState.coins < price) {
              say(`需要 ${price} T币才能开这个盲盒哦～`, 2400, { force: true });
              return;
            }
            rState.coins -= price;
          global.__qiyuTrackAchievement('shopper', 1);
          if (kind === 'snack') {
            // 9% small chance to pull hilarious blind-box trash (expired moldy bread / fishbone / old shoe!)
            if (DUDS.length && Math.random() < 0.09) {
              const dud = DUDS[Math.floor(Math.random() * DUDS.length)];
              addBagItem(dud, 1);
              pet.jiggle(0.28);
              say(`哎呀翻车了！盲盒开出「${dud.name}」放进了背包……`, 3400, { force: true });
            } else {
              const pool = [...FOODS, ...DRINKS];
              const won = pool[Math.floor(Math.random() * pool.length)];
              addBagItem(won, 1);
              pet.triggerJump();
              say(`开盒抽到「${won.name}」（原价 ${won.price} T币），已放进背包！`, 3200, { force: true });
            }
          } else {
            const roll = Math.random();
            if (roll < 0.08 && DUDS.length) {
              const dud = DUDS[Math.floor(Math.random() * DUDS.length)];
              addBagItem(dud, 1);
              pet.jiggle(0.32);
              say(`哈哈哈哈血亏！！500 T币豪赌开出「${dud.name}」……`, 3600, { force: true });
            } else if (roll < 0.22) {
              rState.coins += 888;
              pet.triggerJump();
              maybeDropHappyTCoin(true);
              say('欧皇降临！！开出隐藏款【888 T币 超级大奖】！！', 3800, { force: true });
            } else if (roll < 0.30) {
              addBagItem(FOODS[92], 3);
              pet.jiggle(0.32);
              say('翻车啦哈哈哈哈！开出安慰奖「整颗超酸青柠 ×3」已入背包！', 3400, { force: true });
            } else {
              const won = SPECIALS[Math.floor(Math.random() * SPECIALS.length)];
              if (won.kind === 'dye') {
                addBagItem(won, 1);
                say(`豪赌大胜！开出「${won.name}」已放进背包！`, 3400, { force: true });
              } else {
                if (!rState.ownedSpecials.includes(won.id)) rState.ownedSpecials.push(won.id);
                if (won.acc) {
                  if (!rState.unlockedAccs.includes(won.acc)) rState.unlockedAccs.push(won.acc);
                  pet.accessories[won.acc] = true;
                  if (typeof syncWardrobeUI === 'function') syncWardrobeUI();
                  if (typeof saveState === 'function') saveState();
                  renderUnlockedWardrobeChips();
                }
                if (won.action) {
                  if (!rState.unlockedActions.includes(won.action)) rState.unlockedActions.push(won.action);
                  pet.triggerSsrAction(won.action, 5.5);
                }
                pet.triggerJump();
                say(`一发入魂！！开出限定「${won.name}」！`, 3600, { force: true });
              }
            }
          }
            persist();
            syncCareDom();
            renderBag();
          });
        });
      });
    }

    // ---- Render Categorized Backpack (Icon-Only + Hover Tooltip + Drag to QiYu!) ----
    function getBagCat(item) {
      if (item.type === 'food') return 'food';
      if (item.type === 'drink') return 'drink';
      return 'prop';
    }

    function useBagItemOnQiYu(bagEntry, item) {
      if (item.kind === 'dye') {
        if (item.rainbow) {
          rState.bodyDye = 'rainbow';
          pet.setRainbowBody(true);
        } else if (item.dye) {
          rState.bodyDye = item.dye;
          pet.setBodyColor(item.dye[0], item.dye[1], item.dye[2]);
        } else {
          rState.bodyDye = null;
          pet.setBodyColor(null);
        }
        pet.triggerJump();
        say(`换上「${item.name.replace(/^(SSR · |染色药水 · )/, '')}」新肤色啦！`, 3000, { force: true });
      } else {
        const happyDelta = item.like === 'sour' ? -4 : (item.like === 'weird' ? -2 : (item.like === 'spicy' ? 4 : (item.happy || 14)));
        rState.care.hunger = Math.min(100, rState.care.hunger + (item.hunger || 14));
        rState.care.happy = Math.max(0, Math.min(100, rState.care.happy + happyDelta));
        const reaction = item.like || 'ok';
        triggerEatReaction(reaction, item.c1);
        const prevTaste = rState.tastedFoods[item.id];
        const isFirstTaste = !prevTaste;
        rState.tastedFoods[item.id] = {
          count: (prevTaste ? prevTaste.count : 0) + 1,
          reaction,
          lastTs: Date.now(),
        };
        if (isFirstTaste) {
          if (reaction === 'fav') pushDiaryLog('互动记录', `今天第一次吃到「${item.name}」！好吃到六条腿都在打拍子，偷偷记进最爱榜单里～`);
          else if (reaction === 'weird') pushDiaryLog('互动记录', `人类居然给我喂了「${item.name}」……我已经记在暗黑雷区小本本上了！`);
          else if (reaction === 'spicy') pushDiaryLog('互动记录', `挑战了「${item.name}」，辣到差点喷火，但奇怪地有点上头……`);
          else if (reaction === 'sour') pushDiaryLog('互动记录', `咬了一口「${item.name}」，酸到五官都皱成一团了！`);
        }
        if (reaction === 'fav') {
          pet.triggerJump();
          maybeDropHappyTCoin(false);
        } else {
          pet.jiggle(0.3);
        }
        say(item.line || `吃掉了「${item.name}」！`, 3200, { force: true });
        global.__qiyuTrackAchievement('feeder', 1);
      }
      bagEntry.qty--;
      if (bagEntry.qty <= 0) {
        rState.bag = rState.bag.filter((b) => b !== bagEntry);
      }
      persist();
      syncCareDom();
      renderBag();
      if (typeof renderDossier === 'function') renderDossier();
    }

    function renderBag() {
      const grid = document.getElementById('rewards-bag-grid');
      if (!grid) return;
      const entries = rState.bag
        .map((b) => ({ entry: b, item: ALL_ITEMS.find((x) => x.id === b.id) }))
        .filter((x) => x.item && (activeBagCat === 'all' || getBagCat(x.item) === activeBagCat));

      if (!entries.length) {
        grid.innerHTML = '<div style="font-size:11.5px;color:var(--ink-muted);padding:12px 4px;">暂无物品，点左上角小卖部图标去货架逛逛吧～</div>';
      } else {
        grid.innerHTML = '';
        entries.forEach(({ entry, item }) => {
          const slot = document.createElement('div');
          slot.className = 'rw-bag-slot';
          slot.innerHTML = `<span class="rw-bag-tip">${item.name}</span><span class="rw-bag-qty">${entry.qty}</span>${renderShopItemSvg(item, 36)}`;
          slot.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            activeDragEntry = { entry, item };
            if (dragGhostEl) {
              dragGhostEl.innerHTML = renderShopItemSvg(item, 52);
              dragGhostEl.style.left = e.clientX + 'px';
              dragGhostEl.style.top = e.clientY + 'px';
              dragGhostEl.classList.remove('hidden');
            }
          });
          grid.appendChild(slot);
        });
      }

      // Render unlocked SSR actions & replayable VFX perks row if any!
      const actRow = document.getElementById('rewards-ssr-actions');
      if (actRow) {
        const hasSakura = rState.ownedSpecials.includes('sp20');
        const hasStar = rState.ownedSpecials.includes('sp19');
        if (!rState.unlockedActions.length && !hasSakura && !hasStar) {
          actRow.classList.add('hidden');
        } else {
          actRow.classList.remove('hidden');
          const names = { disco: '迪斯科狂舞', levitate: '悬浮升仙', superhero: '闪电超人' };
          const actBtns = rState.unlockedActions.map((a) => `<button type="button" class="rw-try-btn" data-play-ssr="${a}">${names[a] || a}</button>`).join('');
          const vfxBtns = (hasSakura ? '<button type="button" class="rw-try-btn" data-play-vfx="sakura">樱花花瓣雨</button>' : '')
            + (hasStar ? '<button type="button" class="rw-try-btn" data-play-vfx="star">星光特效</button>' : '');
          actRow.innerHTML = '<span style="font-size:11px;font-weight:700;color:var(--ink-muted);">动作与特效：</span>' + actBtns + vfxBtns;
          actRow.querySelectorAll('[data-play-ssr]').forEach((b) => {
            b.addEventListener('click', () => {
              pet.triggerSsrAction(b.dataset.playSsr, 5.5);
              say(`触发 SSR 专属动作「${b.textContent}」！`, 2600);
            });
          });
          actRow.querySelectorAll('[data-play-vfx]').forEach((b) => {
            b.addEventListener('click', () => {
              if (b.dataset.playVfx === 'sakura') {
                spawnSakuraShower();
                say('樱花花瓣飘落啦～', 2200);
              } else {
                spawnStarTrail(pet.x, pet.y - 90 * pet.SCALE, true);
                say('星光闪闪特效！拖动我飞行时也会自动冒星光哦～', 2400);
              }
            });
          });
        }
      }
    }

    function renderUnlockedWardrobeChips() {
      const headGrid = document.getElementById('wardrobe-head-grid');
      const faceGrid = document.getElementById('wardrobe-face-grid');
      const bodyGrid = document.getElementById('wardrobe-body-grid');
      const vfxBox = document.getElementById('wardrobe-vfx-chips');
      const grids = [headGrid, faceGrid, bodyGrid, vfxBox].filter(Boolean);
      if (!grids.length) return;

      // Clean previously injected reward/shop chips before re-rendering
      grids.forEach((g) => g.querySelectorAll('[data-reward-chip="1"]').forEach((el) => el.remove()));

      const meta = {
        // 发型与头饰
        starHalo: ['head', '悬浮星月光环'], darumaHat: ['head', '开运达摩头套'], beretHat: ['head', '焦糖贝雷帽'],
        sportHeadband: ['head', '元气运动发带'], micHeadset: ['head', '高定珍珠小礼帽'], angelHalo: ['head', '金色天使光环'],
        captainHat: ['head', '海洋船长帽'], sprout: ['head', '头顶小嫩芽'], sleepCap: ['head', '波点睡帽'],
        cakeHat: ['head', '草莓蛋糕帽'], devilHorns: ['head', '叛逆小恶魔角'],
        wolfCut: ['head', '酷炫狼尾短发'], princessCurls: ['head', '梦幻公主大波浪'], afroHair: ['head', '蓬松爆炸头'],
        astroHelmet: ['head', '宇航员头盔'],
        // 眼部与妆容
        starBlush: ['face', '星星贴纸腮红'], roundGoldGlasses: ['face', '金丝圆眼镜'],
        piratePatch: ['face', '小海盗眼罩'], bandaid: ['face', '酷酷创可贴'],
        // 服饰
        starCape: ['body', '星月占卜披风'], luckyKnot: ['body', '招财小红福结'], koiHaori: ['body', '锦鲤祈福羽织'],
        baristaApron: ['body', '咖啡师半身围裙'], trackJacket: ['body', '复古运动外套'], goldMedal: ['body', '冠军金牌'],
        tailorTape: ['body', '裁缝卷尺围脖'], tweedJacket: ['body', '珍珠小香风'], vipBadge: ['body', 'T46 精英工牌'],
        bossSuit: ['body', '霸总小西装'], sailorSuit: ['body', '蓝白水手服'], bearHoodie: ['body', '小熊连帽卫衣'],
        cloudPajamas: ['body', '云朵睡衣'], astroRobe: ['body', '极光水母纱裙'], royalCape: ['body', '皇家丝绒披风'],
        floatRing: ['body', '甜甜圈游泳圈'],
        angelWings: ['body', '圣洁天使羽翼'], demonWings: ['body', '暗黑恶魔蝠翼'], butterflyWings: ['body', '幻彩蝴蝶仙子翼'],
        // 动态特效（单开一栏！）
        vfxStarTrail: ['vfx', '星光泡泡拖尾'], vfxSakura: ['vfx', '樱花花瓣飘落'],
      };

      const targetMap = { head: headGrid, face: faceGrid, body: bodyGrid, vfx: vfxBox };
      let vfxCount = 0;

      rState.unlockedAccs.forEach((acc) => {
        const entry = meta[acc] || ['body', acc];
        const [cat, label] = entry;
        const container = targetMap[cat] || bodyGrid;
        if (!container) return;
        if (cat === 'vfx') vfxCount++;
        const b = document.createElement('button');
        b.type = 'button';
        b.dataset.rewardChip = '1';
        b.dataset.acc = acc;
        b.className = 'item-chip' + (pet.accessories[acc] ? ' active' : '');
        b.textContent = label;
        b.addEventListener('click', () => {
          pet.accessories[acc] = !pet.accessories[acc];
          b.classList.toggle('active', !!pet.accessories[acc]);
          if (typeof saveState === 'function') saveState();
          say(pet.accessories[acc] ? `穿上了「${label}」～` : `脱下了「${label}」～`, 1800);
        });
        container.appendChild(b);
      });

      if (vfxBox) {
        vfxBox.querySelectorAll('.vfx-empty-hint').forEach((el) => el.remove());
        if (vfxCount === 0) {
          const hint = document.createElement('div');
          hint.className = 'vfx-empty-hint';
          hint.style.cssText = 'font-size:11.5px;color:var(--ink-muted);';
          hint.textContent = '在小卖部解锁樱花花瓣、星光拖尾等动态特效后，可在这里自由佩戴或卸下～';
          vfxBox.appendChild(hint);
        }
      }
    }

    // Track hover over QiYu so micro-care bars ONLY appear when hovering on QiYu (never in the way!)
    window.addEventListener('pointermove', (e) => {
      petHoveredForCare = !!(pet && typeof pet.hitTest === 'function' && pet.hitTest(e.clientX, e.clientY));
      if (!activeDragEntry) return;
      if (dragGhostEl) {
        dragGhostEl.style.left = e.clientX + 'px';
        dragGhostEl.style.top = e.clientY + 'px';
      }
      foodHoveringQiYu = activeDragEntry.item.kind !== 'dye' && !!pet.hitTest(e.clientX, e.clientY);
      if (typeof pet.setFoodDragHover === 'function') pet.setFoodDragHover(foodHoveringQiYu);
    });
    window.addEventListener('pointerup', (e) => {
      if (!activeDragEntry) return;
      const { entry, item } = activeDragEntry;
      activeDragEntry = null;
      foodHoveringQiYu = false;
      if (typeof pet.setFoodDragHover === 'function') pet.setFoodDragHover(false);
      if (dragGhostEl) dragGhostEl.classList.add('hidden');
      const nearQiYu = pet.hitTest(e.clientX, e.clientY) || (Math.abs(e.clientX - pet.x) < 75 * pet.SCALE && e.clientY > pet.y - 200 * pet.SCALE && e.clientY < pet.y + 20);
      if (nearQiYu) {
        useBagItemOnQiYu(entry, item);
      }
    });

    // ---- Canvas Pointer Handling for Popped T-Coins, Draggable Bath Sponge & 13:30 Stall Click ----
    let stallClickStart = null;
    canvas.addEventListener('pointerdown', (e) => {
      const px = e.clientX, py = e.clientY;
      if (dailyEventActive && e.button === 0 && !spongeMode && !activeDragEntry) {
        const onPetOrStall = pet.hitTest(px, py) || (Math.abs(px - pet.x) <= 64 * pet.SCALE && py >= pet.y - 68 * pet.SCALE && py <= pet.y + 10 * pet.SCALE);
        stallClickStart = onPetOrStall ? { x: px, y: py, t: Date.now() } : null;
      } else {
        stallClickStart = null;
      }
      // 1. Click popped T-Coin!
      for (let i = poppedCoins.length - 1; i >= 0; i--) {
        const c = poppedCoins[i];
        if (Math.hypot(px - c.x, py - c.y) <= 24) {
          e.stopPropagation();
          rState.coins += c.amount;
          persist();
          syncCareDom();
          floatTexts.push({ x: c.x, y: c.y - 14, text: `+${c.amount}`, color: '#B57600', life: 1.0 });
          poppedCoins.splice(i, 1);
                    return;
        }
      }
      // 2. Grab Bath Sponge!
      if (spongeMode) {
        e.stopPropagation();
        sponge.x = px; sponge.y = py;
        sponge.dragging = true;
        sponge.lastX = px; sponge.lastY = py;
      }
    }, true);

    window.addEventListener('pointerup', (e) => {
      if (stallClickStart && dailyEventActive && e.button === 0) {
        const dist = Math.hypot(e.clientX - stallClickStart.x, e.clientY - stallClickStart.y);
        const dtMs = Date.now() - stallClickStart.t;
        stallClickStart = null;
        if (dist < 6 && dtMs < 350) {
          toggleDailyVendorChat();
        }
      } else {
        stallClickStart = null;
      }
      // Clicking/poking QiYu directly can also gently pop a happy T-Coin!
      if (!dailyEventActive && !spongeMode && !activeDragEntry && e.button === 0 && typeof pet.hitTest === 'function' && pet.hitTest(e.clientX, e.clientY)) {
        maybeDropHappyTCoin(false);
      }
    });

    window.addEventListener('pointermove', (e) => {
      if (!spongeMode || !sponge.dragging) return;
      const px = e.clientX, py = e.clientY;
      const dist = Math.hypot(px - sponge.lastX, py - sponge.lastY);
      sponge.x = px; sponge.y = py;
      sponge.lastX = px; sponge.lastY = py;
      const onQiYu = Math.abs(px - pet.x) < 68 * pet.SCALE && py > pet.y - 195 * pet.SCALE && py < pet.y + 5;
      if (onQiYu && dist > 1.5) {
        sponge.scrubAccum += dist;
        if (Math.random() < 0.6) spawnScrubBubble(px, py);
        if (sponge.scrubAccum > 24) {
          sponge.scrubAccum = 0;
          const prevClean = rState.care.clean;
          const boost = rState.ownedSpecials.includes('sp17') ? 11 : 7;
          rState.care.clean = Math.min(100, rState.care.clean + boost);
          rState.care.happy = Math.min(100, rState.care.happy + 2);
          syncCareDom();
          pet.jiggle(0.14);
          if (prevClean < 100 && rState.care.clean >= 100) {
            for (let k = 0; k < 14; k++) spawnScrubBubble(pet.x + (Math.random() - 0.5) * 75, pet.y - 95 * pet.SCALE + (Math.random() - 0.5) * 75);
            pet.triggerJump();
            say('洗完香喷喷亮晶晶啦！谢谢你给我擦澡～', 3000, { force: true });
            global.__qiyuTrackAchievement('bath', 1);
            maybeDropHappyTCoin(false);
            persist();
          }
        }
      }
    });
    window.addEventListener('pointerup', () => { sponge.dragging = false; });

    // ---- Tab Switching & Sponge Button ----
    function switchRewardsTab(t) {
      document.querySelectorAll('.rw-tab-btn').forEach((b) => b.classList.toggle('active', b.dataset.rwtab === t));
      const qEl = document.getElementById('rw-pane-quests');
      const sEl = document.getElementById('rw-pane-shop');
      const bEl = document.getElementById('rw-pane-bag');
      if (qEl) qEl.classList.toggle('hidden', t !== 'quests');
      if (sEl) sEl.classList.toggle('hidden', t !== 'shop');
      if (bEl) bEl.classList.toggle('hidden', t !== 'bag');
      if (t === 'quests') renderQuests();
      if (t === 'shop') renderShop();
      if (t === 'bag') renderBag();
    }
    document.querySelectorAll('.rw-tab-btn').forEach((b) => {
      b.addEventListener('click', () => switchRewardsTab(b.dataset.rwtab));
    });
    document.querySelectorAll('.rw-bag-cat').forEach((b) => {
      b.addEventListener('click', () => {
        document.querySelectorAll('.rw-bag-cat').forEach((x) => x.classList.remove('active'));
        b.classList.add('active');
        activeBagCat = b.dataset.bcat;
        renderBag();
      });
    });
    const bagToShopBtn = document.getElementById('rw-bag-to-shop');
    if (bagToShopBtn) bagToShopBtn.addEventListener('click', () => switchRewardsTab('shop'));

    const btnSponge = document.getElementById('rw-btn-sponge');
    if (btnSponge) {
      btnSponge.addEventListener('click', () => {
        spongeMode = !spongeMode;
        btnSponge.classList.toggle('active', spongeMode);
        btnSponge.textContent = spongeMode ? '收起海绵' : '海绵擦澡';
        if (spongeMode) {
          sponge.x = Math.max(60, pet.x - 90);
          sponge.y = Math.max(80, pet.y - 80);
          say('按住海绵拖到我身上来回搓搓吧～', 2800);
        }
      });
    }

    const btnResetDye = document.getElementById('rw-btn-reset-dye');
    if (btnResetDye) {
      btnResetDye.addEventListener('click', () => {
        rState.bodyDye = null;
        pet.setBodyColor(null);
        persist();
        say('变回经典活力奇鱼橙啦！', 2200);
      });
    }

    // ---- Expose 60fps Overlay Renderer & Transparent Window Hit-Test ----
    global.__qiyuRewardsHitTest = function (clientX, clientY) {
      if (activeDragEntry) return true;
      if (spongeMode && (sponge.dragging || Math.hypot(clientX - sponge.x, clientY - sponge.y) <= 36)) return true;
      if (dailyEventActive && !pet.isDragging && !pet.isAirborne && !pet.clingSide) {
        if (Math.abs(clientX - pet.x) <= 64 * pet.SCALE && clientY >= pet.y - 68 * pet.SCALE && clientY <= pet.y + 10 * pet.SCALE) return true;
      }
      for (let i = 0; i < poppedCoins.length; i++) {
        if (Math.hypot(clientX - poppedCoins[i].x, clientY - poppedCoins[i].y) <= 24) return true;
      }
      return false;
    };

    function drawVendorStallCounter(ctx, x, y, s) {
      ctx.save();
      ctx.translate(x, y);
      const cw = 112 * s;
      const ch = 54 * s;
      const topY = -56 * s;

      // Ground shadow under stall counter
      ctx.fillStyle = 'rgba(29, 26, 23, 0.14)';
      ctx.beginPath();
      ctx.ellipse(0, 3 * s, cw * 0.56, 6 * s, 0, 0, Math.PI * 2);
      ctx.fill();

      // Wooden counter front body
      ctx.fillStyle = '#D99B5E';
      ctx.strokeStyle = '#8C5320';
      ctx.lineWidth = 2.0 * s;
      ctx.beginPath();
      ctx.roundRect(-cw * 0.48, topY + 8 * s, cw * 0.96, ch - 8 * s, 6 * s);
      ctx.fill();
      ctx.stroke();

      // Vertical wood slat lines
      ctx.strokeStyle = 'rgba(140, 83, 32, 0.28)';
      ctx.lineWidth = 1.3 * s;
      for (let i = -2; i <= 2; i++) {
        const lx = i * (cw * 0.17);
        ctx.beginPath();
        ctx.moveTo(lx, topY + 10 * s);
        ctx.lineTo(lx, topY + ch - 2 * s);
        ctx.stroke();
      }

      // Red & white striped mini valance under countertop
      const stripes = 8;
      const sw = (cw * 0.98) / stripes;
      for (let i = 0; i < stripes; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#E25A2B' : '#FFFDF8';
        ctx.beginPath();
        ctx.roundRect(-cw * 0.49 + i * sw, topY + 8 * s, sw, 9 * s, [0, 0, 4 * s, 4 * s]);
        ctx.fill();
      }

      // Warm wooden countertop ledge
      ctx.fillStyle = '#F2C185';
      ctx.strokeStyle = '#8C5320';
      ctx.lineWidth = 2.0 * s;
      ctx.beginPath();
      ctx.roundRect(-cw * 0.54, topY, cw * 1.08, 10 * s, 4 * s);
      ctx.fill();
      ctx.stroke();

      // Cute mini blind-box prop & coin jar on countertop
      ctx.fillStyle = '#FFE0B5';
      ctx.strokeStyle = '#C97A2B';
      ctx.lineWidth = 1.4 * s;
      ctx.beginPath();
      ctx.roundRect(-cw * 0.40, topY - 12 * s, 14 * s, 12 * s, 3 * s);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFD43B';
      ctx.strokeStyle = '#C98A00';
      ctx.beginPath();
      ctx.arc(cw * 0.34, topY - 5 * s, 5.5 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Hanging wooden signboard "13:30 奇鱼小摊" (generous left/right padding!)
      ctx.fillStyle = '#FFF9EE';
      ctx.strokeStyle = '#9C5C24';
      ctx.lineWidth = 1.5 * s;
      ctx.beginPath();
      ctx.roundRect(-43 * s, topY + 23 * s, 86 * s, 18 * s, 5 * s);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#7A3E12';
      ctx.font = `800 ${Math.round(8.5 * s)}px -apple-system, "PingFang SC", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('13:30 奇鱼小摊', 0, topY + 32.5 * s, 74 * s);
      ctx.restore();
    }

    global.__qiyuRewardsRenderOverlay = function (ctx, dt) {
      const s = pet.SCALE;
      const now = performance.now();

      // Draw 13:30–14:00 wooden stall counter right in front of QiYu's legs!
      if (dailyEventActive && !pet.isDragging && !pet.isAirborne && !pet.clingSide && pet.boxBlend < 0.2) {
        drawVendorStallCounter(ctx, pet.x, pet.y, s);
      }

      // Keep chat-style 13:30 stall card anchored neatly beside/above QiYu (never blocking screen center!)
      if (dailyEventEl && !dailyEventEl.classList.contains('hidden')) {
        const cardW = 286;
        const leftSpace = pet.x - 76 * s;
        const rightSpace = window.innerWidth - (pet.x + 76 * s);
        let cx = rightSpace >= cardW + 16 ? (pet.x + 76 * s) : (leftSpace >= cardW + 16 ? (pet.x - 76 * s - cardW) : Math.max(12, Math.min(window.innerWidth - cardW - 12, pet.x - cardW / 2)));
        const cy = Math.max(20, Math.min(window.innerHeight - 210, pet.y - 195 * s));
        dailyEventEl.style.left = `${cx}px`;
        dailyEventEl.style.top = `${cy}px`;
      }

      // Anchor 3-line floating micro-bars cleanly BESIDE QiYu (never overlapping head/body!), ONLY on hover, 100% click-through!
      if (microCareEl) {
        const canShow = rState.careEnabled !== false && !pet.__expressAway && !pet.jr.active && pet.boxBlend < 0.2 && (petHoveredForCare || spongeMode || foodHoveringQiYu);
        microCareEl.classList.toggle('visible', canShow);
        if (canShow) {
          const head = typeof pet.getHeadWorldPos === 'function' ? pet.getHeadWorldPos() : { x: pet.x, y: pet.y - 135 * s };
          const mw = microCareEl.offsetWidth || 108;
          const placeLeft = pet.clingSide === 'right' || (head.x + 78 * s + mw > window.innerWidth - 12);
          const mx = placeLeft
            ? Math.max(12, head.x - 78 * s - mw)
            : Math.min(window.innerWidth - mw - 12, head.x + 78 * s);
          const my = Math.max(24, Math.min(window.innerHeight - 76, head.y - 18 * s));
          microCareEl.style.left = `${mx}px`;
          microCareEl.style.top = `${my}px`;
        }
      }

      // Anchor Rainbow Unlock Bubble right above QiYu
      if (unlockBubbleEl && !unlockBubbleEl.classList.contains('hidden')) {
        const bx = Math.max(150, Math.min(window.innerWidth - 150, pet.x));
        const by = Math.max(86, pet.y - 196 * s);
        unlockBubbleEl.style.left = `${bx}px`;
        unlockBubbleEl.style.top = `${by}px`;
      }

      ctx.save();
      ctx.setTransform(pet.dpr, 0, 0, pet.dpr, 0, 0);

      // Subtle dirt smudges when clean < 75
      if (rState.careEnabled !== false && rState.care.clean < 75 && pet.boxBlend < 0.2) {
        const a = Math.max(0, Math.min(0.42, (75 - rState.care.clean) / 110));
        ctx.fillStyle = `rgba(110, 86, 62, ${a.toFixed(2)})`;
        [[-18, -120, 5.5], [20, -108, 4.8], [-8, -76, 6.2], [14, -60, 4.8]].forEach(([dx, dy, r]) => {
          ctx.beginPath(); ctx.arc(pet.x + dx * s, pet.y + dy * s, r * s, 0, Math.PI * 2); ctx.fill();
        });
      }

      // Expressive Eating Reaction Floating VFX + Emoji (anchored strictly to real Head Pos!)
      if (eatFx) {
        eatFx.timer -= dt;
        const elapsed = eatFx.maxTimer - eatFx.timer;
        const fade = Math.min(1, Math.max(0, eatFx.timer / 0.45));
        const head = typeof pet.getHeadWorldPos === 'function' ? pet.getHeadWorldPos() : { x: pet.x, y: pet.y - 120 * s };
        const headCx = head.x, headCy = head.y;
        ctx.save();
        ctx.globalAlpha = fade;
        const emojiMap = {
          fav: ['💖', '✨', '😋'],
          spicy: ['🔥', '💨', '🌶️'],
          sour: ['😖', '🍋', '⚡'],
          weird: ['💧', '❓', '😵'],
          meh: ['😐', '💭'],
          ok: ['😋', '🎵', '✨'],
        };
        const ems = emojiMap[eatFx.kind] || emojiMap.ok;
        ctx.font = `${Math.round(16 * Math.max(0.85, s))}px "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ems.forEach((em, idx) => {
          const spread = (idx - 1) * 28 * s;
          const bob = Math.sin(elapsed * 6 + idx * 1.4) * 5;
          const rise = Math.min(34 * s, elapsed * 24 * s);
          ctx.fillText(em, headCx + spread + bob * 0.4, headCy - 36 * s - rise - (idx === 1 ? 8 * s : 0));
        });
        eatFx.particles.forEach((p) => {
          p.vy += 240 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
          if (p.life <= 0) return;
          ctx.globalAlpha = Math.max(0, Math.min(1, p.life)) * fade;
          ctx.fillStyle = p.kind === 'crumb' ? p.color : '#FFD43B';
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
        });
        ctx.restore();
        if (eatFx.timer <= 0) eatFx = null;
      }

      // Motion-triggered wearable VFX (dragging, throwing, jumping, bouncing QiYu!)
      const isEnergeticMove = !!(pet.isDragging || pet.isAirborne || Math.abs((pet.squash || 1) - 1) > 0.08 || Math.abs(pet.squashVel || 0) > 1.6);
      if (pet.accessories.vfxStarTrail && isEnergeticMove && Math.random() < 0.45) {
        spawnStarTrail(pet.x, pet.y - 90 * s, false);
      }
      if (pet.accessories.vfxSakura && isEnergeticMove && Math.random() < 0.36) {
        perkVfxParticles.push({
          kind: 'sakura',
          x: pet.x + (Math.random() - 0.5) * 64 * s,
          y: pet.y - 105 * s + (Math.random() - 0.5) * 44 * s,
          vx: -20 + Math.random() * 40,
          vy: 28 + Math.random() * 38,
          r: 4.2 + Math.random() * 3.0,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 4.2,
          color: Math.random() < 0.5 ? '#FFB3C6' : '#FF8FAB',
          life: 1.6 + Math.random() * 0.5,
          maxLife: 2.1,
        });
      }

      // Render Sakura petals & Starlight VFX particles!
      if (perkVfxParticles.length) {
        perkVfxParticles.forEach((p) => {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.rot += p.vrot * dt;
          p.life -= dt;
          if (p.life <= 0) return;
          const a = Math.max(0, Math.min(1, p.life / Math.min(0.6, p.maxLife)));
          ctx.save();
          ctx.globalAlpha = a;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          if (p.kind === 'sakura') {
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.ellipse(0, 0, p.r * 1.45, p.r * 0.72, 0, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillStyle = p.color;
            ctx.beginPath();
            for (let k = 0; k < 4; k++) {
              const ang = (k * Math.PI) / 2;
              const ox = Math.cos(ang) * p.r;
              const oy = Math.sin(ang) * p.r;
              if (k === 0) ctx.moveTo(ox, oy);
              else ctx.quadraticCurveTo(0, 0, ox, oy);
            }
            ctx.closePath();
            ctx.fill();
          }
          ctx.restore();
        });
        perkVfxParticles = perkVfxParticles.filter((p) => p.life > 0);
      }

      // Soap Bubbles
      if (bathBubbles.length) {
        bathBubbles.forEach((b) => {
          b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt * 0.72;
          ctx.globalAlpha = Math.max(0, b.life);
          ctx.fillStyle = `hsla(${b.hue}, 85%, 78%, 0.45)`;
          ctx.strokeStyle = `hsla(${b.hue}, 88%, 62%, 0.85)`;
          ctx.lineWidth = 1.3;
          ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        });
        ctx.globalAlpha = 1;
        bathBubbles = bathBubbles.filter((b) => b.life > 0);
      }

      // Popped Collectible T-Coins (vanish after 10s!)
      if (poppedCoins.length) {
        poppedCoins.forEach((c) => {
          c.vy += 420 * dt; c.x += c.vx * dt; c.y += c.vy * dt;
          if (c.y >= c.floorY) {
            c.y = c.floorY; c.vy = -c.vy * 0.42; c.vx *= 0.74;
            if (Math.abs(c.vy) < 18) c.vy = 0;
          }
          c.x = Math.max(24, Math.min(window.innerWidth - 24, c.x));
          c.spin += dt * 3.8; c.life -= dt;
          const alpha = c.life < 2.0 ? (0.35 + 0.65 * Math.abs(Math.sin(c.life * 7))) : 1.0;
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.translate(c.x, c.y);
          ctx.scale(0.72 + Math.abs(Math.cos(c.spin)) * 0.28, 1);
          ctx.fillStyle = '#FFD43B'; ctx.strokeStyle = '#C98A00'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = '#8C5800'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(-4.5, -3.2); ctx.lineTo(4.5, -3.2); ctx.moveTo(0, -3.2); ctx.lineTo(0, 5.2); ctx.stroke();
          ctx.restore();
        });
        poppedCoins = poppedCoins.filter((c) => c.life > 0);
      }

      // Floating "+10 T币" texts
      if (floatTexts.length) {
        ctx.font = '800 13px -apple-system, sans-serif';
        ctx.textAlign = 'center';
        floatTexts.forEach((f) => {
          f.y -= 32 * dt; f.life -= dt * 0.9;
          ctx.globalAlpha = Math.max(0, f.life);
          ctx.fillStyle = f.color;
          ctx.fillText(f.text, f.x, f.y);
        });
        ctx.globalAlpha = 1;
        floatTexts = floatTexts.filter((f) => f.life > 0);
      }

      // Draggable Bath Sponge
      if (spongeMode) {
        ctx.save();
        ctx.translate(sponge.x, sponge.y);
        ctx.rotate(sponge.dragging ? Math.sin(now * 0.025) * 0.16 : -0.12);
        ctx.fillStyle = '#FFE066'; ctx.strokeStyle = '#D49A1A'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.roundRect(-22, -14, 44, 26, 8); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#E8B838';
        [[-11, -5, 3], [4, -6, 2.2], [13, -1, 2.8], [-5, 4, 2.6], [8, 5, 2]].forEach(([px, py, pr]) => {
          ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill();
        });
        ctx.restore();
      }
      ctx.restore();
    };

    // Lightweight delegated listeners for Tarot, Sticks, Chat, Workshop, Todo/Feishu & Friends achievements!
    document.addEventListener('click', (e) => {
      const t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('#btn-draw-stick')) global.__qiyuTrackAchievement('sticks', 1);
      else if (t.closest('#btn-tarot-confirm')) global.__qiyuTrackAchievement('tarot', 1);
      else if (t.closest('#btn-chat-send')) global.__qiyuTrackAchievement('chat', 1);
      else if (t.closest('#studio-publish-btn') || t.closest('#studio-save-local-btn')) global.__qiyuTrackAchievement('workshop', 1);
      else if (t.closest('#btn-feishu-sync')) global.__qiyuTrackAchievement('focus', 1);
      else if (t.closest('[data-action="summon-friend"]')) global.__qiyuTrackAchievement('friends', 1);
      else if (t.closest('#btn-wg-guess')) global.__qiyuTrackAchievement('wordguess', 1);
    }, true);
    document.addEventListener('change', (e) => {
      const t = e.target;
      if (t && t.type === 'checkbox' && t.checked && t.closest('#todo-list')) {
        global.__qiyuTrackAchievement('focus', 1);
      }
    }, true);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.target && e.target.id === 'chat-input' && e.target.value.trim()) {
        global.__qiyuTrackAchievement('chat', 1);
      }
    }, true);

    // =========================================================================
    // Daily 13:30–14:00 Half-Hour Limited Stall Event (QiYu wears vendor outfit!)
    // 5 rotating daily events: 0=Half-Price BlindBox, 1=50% Off Dish, 2=Flash Special, 3=RPS Emoji Game, 4=Trade Bag Item for BlindBox
    // =========================================================================
    let dailyEventEl = null;
    let dailyEventActive = false;
    let stallConsiderClicks = 0;

    function endDailyVendorEvent(customMsg) {
      dailyEventActive = false;
      pet.accessories.vendorApron = false;
      if (typeof syncWardrobeUI === 'function') syncWardrobeUI();
      if (typeof saveState === 'function') saveState();
      rState.dailyEventDoneDateV3 = todayStr();
      persist();
      if (dailyEventEl) { dailyEventEl.remove(); dailyEventEl = null; }
      say(customMsg || '今日 13:30 限时活动结束啦，明天下午一点半再来看看吧～', 3600, { force: true });
    }

    function launchDailyVendorEvent() {
      if (dailyEventActive || rState.dailyEventDoneDateV3 === todayStr()) return;
      dailyEventActive = true;
      pet.accessories.vendorApron = true;
      if (typeof syncWardrobeUI === 'function') syncWardrobeUI();
      if (pet.clingSide) {
        pet.clingSide = null;
        pet.x = Math.max(120, Math.min(window.innerWidth - 120, pet.x));
      }
      pet.setPatrolMode('stay');
      pet.triggerJump();
      say('13:30 限时小摊开张啦！半小时内随时点我来看看今天有什么好货～', 4200, { force: true });
    }

    function toggleDailyVendorChat() {
      if (!dailyEventActive) return;
      if (dailyEventEl) {
        dailyEventEl.classList.toggle('hidden');
        return;
      }
      const seed = daySeed(todayStr());
      const evType = seed % 5; // 0..4 rotating every day!
      const el = document.createElement('div');
      el.className = 'floating-panel';
      el.id = 'panel-daily-vendor';
      el.style.cssText = 'position:fixed;z-index:55;width:286px;transform:none;';

      let bodyHtml = '';
      if (evType === 0) {
        bodyHtml = `
          <div style="font-size:12.5px;line-height:1.5;">13:30 限时小摊开张！今天特供<strong>半价豪赌盲盒</strong>（原价 500 T币，现在只要 <strong>250 T币</strong>，限购 1 次）！</div>
          <div style="display:flex;gap:8px;margin-top:8px;">
            <button type="button" class="primary-btn" data-ev="buy-blind" style="flex:1;">${SVG_TCOIN} 250 赌一把</button>
            <button type="button" class="secondary-btn" data-ev="consider">考虑一下</button>
          </div>`;
      } else if (evType === 1) {
        const dish = FOODS[(seed * 13) % FOODS.length];
        const halfP = Math.max(8, Math.round(dish.price * 0.5));
        bodyHtml = `
          <div style="display:flex;align-items:center;gap:10px;">
            ${renderShopItemSvg(dish, 48)}
            <div style="font-size:12px;line-height:1.45;">13:30 限时五折！<strong>${dish.name}</strong> 只要 <strong>${halfP} T币</strong>！</div>
          </div>
          <div style="display:flex;gap:8px;margin-top:8px;">
            <button type="button" class="primary-btn" data-ev="buy-dish" data-id="${dish.id}" data-p="${halfP}" style="flex:1;">${SVG_TCOIN} ${halfP} 抢购</button>
            <button type="button" class="secondary-btn" data-ev="consider">考虑一下</button>
          </div>`;
      } else if (evType === 2) {
        const sp = SPECIALS[(seed * 7) % SPECIALS.length];
        bodyHtml = `
          <div style="display:flex;align-items:center;gap:10px;">
            ${renderShopItemSvg(sp, 48)}
            <div style="font-size:12px;line-height:1.45;">13:30 快闪特别柜台！限时直售 <strong>${sp.name}</strong>！</div>
          </div>
          <div style="display:flex;gap:8px;margin-top:8px;">
            <button type="button" class="primary-btn" data-ev="buy-sp" data-id="${sp.id}" style="flex:1;">${SVG_TCOIN} ${sp.price} 拿下</button>
            <button type="button" class="secondary-btn" data-ev="consider">考虑一下</button>
          </div>`;
      } else if (evType === 3) {
        bodyHtml = `
          <div style="font-size:12.5px;line-height:1.5;">13:30 奇鱼猜拳小摊！赢了送你 <strong>40 T币</strong>，输了也有 5 T币安慰奖～选一个出拳吧！</div>
          <div style="display:flex;gap:8px;justify-content:center;margin-top:8px;">
            <button type="button" class="secondary-btn" data-rps="0" style="font-size:20px;padding:6px 14px;">✊</button>
            <button type="button" class="secondary-btn" data-rps="1" style="font-size:20px;padding:6px 14px;">✌️</button>
            <button type="button" class="secondary-btn" data-rps="2" style="font-size:20px;padding:6px 14px;">🖐️</button>
          </div>`;
      } else {
        const bagPick = rState.bag.length ? ALL_ITEMS.find((x) => x.id === rState.bag[0].id) : null;
        bodyHtml = bagPick ? `
          <div style="display:flex;align-items:center;gap:10px;">
            ${renderShopItemSvg(bagPick, 46)}
            <div style="font-size:12px;line-height:1.45;">13:30 以物换物小摊！奇鱼想用 <strong>1 个神秘盲盒</strong> 换你背包里的「<strong>${bagPick.name}</strong>」，换不换？</div>
          </div>
          <div style="display:flex;gap:8px;margin-top:8px;">
            <button type="button" class="primary-btn" data-ev="trade" data-id="${bagPick.id}" style="flex:1;">成交！换盲盒</button>
            <button type="button" class="secondary-btn" data-ev="consider">考虑一下</button>
          </div>` : `
          <div style="font-size:12.5px;line-height:1.5;">13:30 奇鱼猜拳小摊！赢了送你 <strong>40 T币</strong>，选一个出拳吧！</div>
          <div style="display:flex;gap:8px;justify-content:center;margin-top:8px;">
            <button type="button" class="secondary-btn" data-rps="0" style="font-size:20px;padding:6px 14px;">✊</button>
            <button type="button" class="secondary-btn" data-rps="1" style="font-size:20px;padding:6px 14px;">✌️</button>
            <button type="button" class="secondary-btn" data-rps="2" style="font-size:20px;padding:6px 14px;">🖐️</button>
          </div>`;
      }

      el.innerHTML = `
        <div class="panel-header">
          <h3>13:30 奇鱼小摊 · 聊一聊</h3>
          <button class="panel-close" data-ev="min" aria-label="收起对话" title="先收起，14:00前随时点奇鱼再来">×</button>
        </div>
        <div class="panel-body">${bodyHtml}</div>
      `;
      document.body.appendChild(el);
      dailyEventEl = el;

      el.querySelectorAll('[data-ev="min"]').forEach((b) => b.addEventListener('click', () => {
        if (dailyEventEl) dailyEventEl.classList.add('hidden');
      }));
      el.querySelectorAll('[data-ev="consider"]').forEach((b) => b.addEventListener('click', () => {
        if (stallConsiderClicks >= 3) {
          endDailyVendorEvent();
          return;
        }
        stallConsiderClicks++;
        if (stallConsiderClicks >= 3) b.textContent = '不买了';
        if (dailyEventEl) dailyEventEl.classList.add('hidden');
        say(stallConsiderClicks >= 3 ? '好吧～如果真不买，下次点「不买了」我就收摊啦！' : '好呀，慢慢考虑，14:00 前随时再点我～', 2800, { force: true });
      }));
      const buyBlind = el.querySelector('[data-ev="buy-blind"]');
      if (buyBlind) buyBlind.addEventListener('click', () => {
        if (rState.coins < 250) { endDailyVendorEvent('T币不够啦～今日活动结束，明天下午一点半再来看看吧！'); return; }
        rState.coins -= 250;
        const won = SPECIALS[Math.floor(Math.random() * SPECIALS.length)];
        if (won.kind === 'dye') addBagItem(won, 1);
        else if (won.acc) { if (!rState.unlockedAccs.includes(won.acc)) rState.unlockedAccs.push(won.acc); pet.accessories[won.acc] = true; renderUnlockedWardrobeChips(); }
        syncCareDom();
        endDailyVendorEvent(`半价盲盒开出「${won.name}」！今日小摊收摊啦，明天 13:30 见～`);
      });
      const buyDish = el.querySelector('[data-ev="buy-dish"]');
      if (buyDish) buyDish.addEventListener('click', () => {
        const p = Number(buyDish.dataset.p);
        const it = ALL_ITEMS.find((x) => x.id === buyDish.dataset.id);
        if (!it || rState.coins < p) { endDailyVendorEvent('T币不够啦～今日活动结束，明天下午一点半再来看看吧！'); return; }
        rState.coins -= p; addBagItem(it, 1); syncCareDom();
        endDailyVendorEvent(`五折抢到「${it.name}」放入背包！明天 13:30 见～`);
      });
      const buySp = el.querySelector('[data-ev="buy-sp"]');
      if (buySp) buySp.addEventListener('click', () => {
        const it = SPECIALS.find((x) => x.id === buySp.dataset.id);
        if (!it || rState.coins < it.price) { endDailyVendorEvent('T币不够啦～今日活动结束，明天下午一点半再来看看吧！'); return; }
        executeBuy(it, 1);
        endDailyVendorEvent(`快闪拿下「${it.name}」！明天 13:30 见～`);
      });
      const tradeBtn = el.querySelector('[data-ev="trade"]');
      if (tradeBtn) tradeBtn.addEventListener('click', () => {
        const b = rState.bag.find((x) => x.id === tradeBtn.dataset.id);
        if (b) { b.qty--; if (b.qty <= 0) rState.bag = rState.bag.filter((x) => x !== b); }
        const pool = [...FOODS, ...DRINKS, ...SPECIALS.filter((s) => s.kind === 'dye')];
        const won = pool[Math.floor(Math.random() * pool.length)];
        addBagItem(won, 1);
        endDailyVendorEvent(`成交！换到盲盒开出「${won.name}」放进背包啦，明天 13:30 见～`);
      });
      el.querySelectorAll('[data-rps]').forEach((b) => b.addEventListener('click', () => {
        const u = Number(b.dataset.rps);
        const q = Math.floor(Math.random() * 3);
        const icons = ['✊', '✌️', '🖐️'];
        if (u === q) {
          say(`奇鱼也出了 ${icons[q]}，平局！再来一把！`, 2000, { force: true });
          return;
        }
        const win = (u === 0 && q === 1) || (u === 1 && q === 2) || (u === 2 && q === 0);
        const prize = win ? 40 : 5;
        rState.coins += prize;
        syncCareDom();
        endDailyVendorEvent(win ? `你出 ${icons[u]} 赢了奇鱼的 ${icons[q]}！奖励 ${prize} T币，明天 13:30 见～` : `奇鱼出 ${icons[q]} 赢啦！送你 ${prize} T币安慰奖，明天 13:30 见～`);
      }));
    }

    // Check every 30s if it's 13:30–14:00 local time!
    function checkDailyStallWindow() {
      const now = new Date();
      const mins = now.getHours() * 60 + now.getMinutes();
      const inWindow = mins >= 13 * 60 + 30 && mins < 14 * 60;
      if (inWindow && !dailyEventActive && rState.dailyEventDoneDateV3 !== todayStr()) {
        launchDailyVendorEvent();
      } else if (!inWindow && dailyEventActive) {
        endDailyVendorEvent('下午两点到啦，今日 13:30 小摊收摊咯，明天再来吧～');
      }
    }
    setTimeout(checkDailyStallWindow, 1200);
    setInterval(checkDailyStallWindow, 30000);

    // =========================================================================
    // QiYu Dossier (奇鱼档案：此刻状态 · 美食喜好排行 · 奇鱼日记)
    // =========================================================================
    const QIYU_SECRET_DIARIES = [
      { tag: '悄悄话', kind: 'hint', text: '昨晚梦到一片橙红色带白纹的海浪，沾一点绿绿的呛鼻子酱……醒来口水流了一桌子。' },
      { tag: '碎碎念', kind: 'note', text: '刚才偷偷数了一下自己的腿，从左往右数了六条，从右往左数还是六条，松了一口气。' },
      { tag: '悄悄话', kind: 'hint', text: '路过巷口闻到一股像隔夜发酵袜子一样神秘的灰绿色豆香，我发誓这辈子绝对不要碰那个东西。' },
      { tag: '摘抄', kind: 'note', text: '「大海不会催你赶进度，海浪只是反复把贝壳推到岸边。」——今天也慢一点没关系。' },
      { tag: '悄悄话', kind: 'hint', text: '今天看到天上的云像一个粉红糖霜撒满彩针的大圆圈，如果能套在腰上漂浮就好了……' },
      { tag: '碎碎念', kind: 'note', friends: true, text: '小盒子今天把盖子顶开一条缝偷看我，被我发现后啪地合上了。珍石在旁边叹了三口气。' },
      { tag: '悄悄话', kind: 'hint', text: '总觉得某种圆滚滚、切开会爆出金黄色流心、裹着酥皮的广式点心，天生就该属于我。' },
      { tag: '摘抄', kind: 'note', text: '「人生就像小卖部的盲盒，你永远不知道下一秒开出的是发光的彩虹，还是发霉的面包。」' },
      { tag: '悄悄话', kind: 'hint', text: '下午一点半的风好像特别香，如果那个时候去摆个小摊，说不定能遇到愿意跟我猜拳的人类。' },
      { tag: '碎碎念', kind: 'note', friends: true, text: '干贝说它跳得比我高，我没反驳，毕竟我头上有时候长着发光的星月光环，不好意思炫耀。' },
      { tag: '悄悄话', kind: 'hint', text: '听说有一种翠绿色的酸球，咬一口五官会自动往中间集合……千万别让我碰到。' },
      { tag: '摘抄', kind: 'note', text: '「所谓同频奇遇，就是你刚好在敲键盘，而我刚好在屏幕角落打了个滚。」' },
      { tag: '悄悄话', kind: 'hint', text: '如果能喝下一瓶会发光的流动七彩药水，晚上关灯后我是不是就能当桌面小夜灯了？' },
      { tag: '碎碎念', kind: 'note', friends: true, text: '乌球今天又沉默地滚过我脚边，它一句话没说，但我感觉它已经算出了宇宙的终极答案。' },
      { tag: '悄悄话', kind: 'hint', text: '冰冰凉凉、顶着厚厚一层绵密白桃奶盖的茶，光想想我的六条腿就已经开始原地踏步了。' },
      { tag: '碎碎念', kind: 'note', text: '人类好像很喜欢把我拉长……其实被拉长的时候视野特别好，能看到屏幕顶上有没有落灰。' },
    ];
    const QIYU_BIRTH_ISO = '2026-12-02';
    const FRIENDS_DEBUT_ISO = '2026-12-06';
    const SVG_QIYU_MINI = '<svg width="24" height="24" viewBox="0 0 36 36" fill="none"><rect x="4" y="6" width="28" height="17" rx="7" fill="#E25A2B"/><rect x="11" y="21" width="14" height="9" rx="4" fill="#E25A2B"/><ellipse cx="14.5" cy="14" rx="4.2" ry="5" fill="#FFF"/><ellipse cx="21.5" cy="14" rx="4.2" ry="5" fill="#FFF"/><ellipse cx="15.2" cy="14.2" rx="1.4" ry="2.2" fill="#1D1A17"/><ellipse cx="20.8" cy="14.2" rx="1.4" ry="2.2" fill="#1D1A17"/><ellipse cx="18" cy="21" rx="4.6" ry="2.2" fill="#FFF"/><line x1="15.5" y1="21" x2="20.5" y2="21" stroke="#1D1A17" stroke-width="1.4" stroke-linecap="round"/></svg>';

    const DS_WHISPERS = [
      '正在偷偷数自己有几条腿…好像还是六条。',
      '刚才好像闻到三文鱼的香味了，是错觉吗？',
      '屏幕今天亮晶晶的，适合原地扭两下。',
      '在想要不要去小卖部赌一发盲盒，又怕开出青柠…',
      '如果你累了，可以戳我一下，我给你表演翻跟头。',
    ];

    let activeDossierTab = 'status';
    const _initNow = new Date();
    let calYear = _initNow.getFullYear();
    let calMonth = _initNow.getMonth(); // 0..11
    let selectedDiaryIso = `${calYear}-${String(calMonth + 1).padStart(2, '0')}-${String(_initNow.getDate()).padStart(2, '0')}`;

    document.querySelectorAll('[data-dstab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeDossierTab = btn.dataset.dstab;
        document.querySelectorAll('[data-dstab]').forEach((b) => b.classList.toggle('active', b === btn));
        ['status', 'foods', 'diary'].forEach((t) => {
          const p = document.getElementById(`ds-pane-${t}`);
          if (p) p.classList.toggle('hidden', t !== activeDossierTab);
        });
        renderDossier();
      });
    });

    function renderDossier() {
      const pStatus = document.getElementById('ds-pane-status');
      const pFoods = document.getElementById('ds-pane-foods');
      const pDiary = document.getElementById('ds-pane-diary');
      if (!pStatus || !pFoods || !pDiary) return;

      // 1. Status Tab (此刻状态 · 清爽手账风)
      const c = rState.care;
      const moodLabel = c.happy >= 80 ? '超级开心' : (c.happy >= 55 ? '悠闲自在' : '有点求抱抱');
      const hungerWord = c.hunger >= 75 ? '肚皮圆滚滚' : (c.hunger >= 40 ? '想吃点零食' : '肚子咕噜叫');
      const cleanWord = c.clean >= 75 ? '香喷喷的' : (c.clean >= 40 ? '有点小灰尘' : '急需泡泡澡');
      const dyeWord = pet.rainbowBody ? '炫光彩虹' : (rState.bodyDye ? '限定染色' : '经典奇鱼橙');
      const tastedCount = Object.keys(rState.tastedFoods || {}).length;
      const dSeed = new Date().getDate() + new Date().getMonth() * 31;
      const whisper = DS_WHISPERS[dSeed % DS_WHISPERS.length];

      pStatus.innerHTML = `
        <div class="ds-hero">
          <div class="ds-hero-top">
            <div style="display:flex;align-items:center;gap:9px;">
              <div class="ds-avatar-dot" style="background:#FFF0E8;box-shadow:none;border:1px solid #F4D8C8;">${SVG_QIYU_MINI}</div>
              <div>
                <div style="font-size:14px;font-weight:900;color:var(--ink);">奇鱼 QiYu</div>
                <div style="font-size:10.5px;color:var(--ink-muted);margin-top:1px;">当前肤色 · ${dyeWord}</div>
              </div>
            </div>
            <span class="ds-mood-pill">${moodLabel}</span>
          </div>
          <div class="ds-meters">
            <div class="ds-meter-row"><span class="ds-meter-lbl">快乐</span><div class="ds-meter-bar"><div class="ds-meter-fill" style="width:${Math.round(c.happy)}%;background:#F06595;"></div></div><span class="ds-meter-word">${Math.round(c.happy)}</span></div>
            <div class="ds-meter-row"><span class="ds-meter-lbl">饱腹</span><div class="ds-meter-bar"><div class="ds-meter-fill" style="width:${Math.round(c.hunger)}%;background:#F59F00;"></div></div><span class="ds-meter-word">${hungerWord}</span></div>
            <div class="ds-meter-row"><span class="ds-meter-lbl">清洁</span><div class="ds-meter-bar"><div class="ds-meter-fill" style="width:${Math.round(c.clean)}%;background:#339AF0;"></div></div><span class="ds-meter-word">${cleanWord}</span></div>
          </div>
          <div class="ds-whisper">「${whisper}」</div>
        </div>
        <div class="ds-mini-stats">
          <div class="ds-mini-tile"><span>已尝口味</span><strong>${tastedCount} 种</strong></div>
          <div class="ds-mini-tile"><span>互动记忆</span><strong>${(rState.diaryLogs || []).length} 条</strong></div>
        </div>
      `;

      // 2. Food Preference Ranking Tab (美食喜好排行 · 朋友聚会新生活风)
      const tiers = [
        { key: 'fav', title: '超级最爱', badge: '挚爱榜', bg: '#FFE8EF', fg: '#C92A54' },
        { key: 'ok', title: '还不错哦', badge: '喜欢', bg: '#FFF4E0', fg: '#B56B00' },
        { key: 'meh', title: '一般般啦', badge: '普通', bg: '#F4F1EC', fg: '#7A6F66' },
        { key: 'spicy', title: '辣到喷火', badge: '刺激', bg: '#FFE8E6', fg: '#C92A2A' },
        { key: 'sour', title: '酸到变形', badge: '酸爽', bg: '#F2FAD9', fg: '#5C7A00' },
        { key: 'weird', title: '暗黑雷区', badge: '吃不惯', bg: '#EEF0F4', fg: '#495057' },
      ];
      const tastedMap = rState.tastedFoods || {};
      pFoods.innerHTML = tiers.map((t) => {
        const matched = Object.keys(tastedMap)
          .filter((id) => tastedMap[id].reaction === t.key)
          .map((id) => ({ item: ALL_ITEMS.find((x) => x.id === id), info: tastedMap[id] }))
          .filter((x) => x.item)
          .sort((a, b) => b.info.count - a.info.count);
        const mysterySlots = Math.max(0, 2 - matched.length);
        return `
          <div class="ds-rank-group">
            <div class="ds-rank-hdr">
              <span>${t.title}</span>
              <span class="ds-rank-badge" style="background:${t.bg};color:${t.fg};">${t.badge} · ${matched.length}</span>
            </div>
            <div class="ds-food-list">
              ${matched.map(({ item, info }) => `
                <div class="ds-food-chip" data-ds-food="${item.id}" title="${item.line || ''}">
                  ${renderShopItemSvg(item, 20)}
                  <span>${item.name}</span>
                  ${info.count > 1 ? `<span style="font-size:9.5px;color:#9C8B7C;">×${info.count}</span>` : ''}
                </div>
              `).join('')}
              ${Array.from({ length: mysterySlots }).map(() => '<div class="ds-food-chip mystery">? 待投喂</div>').join('')}
            </div>
          </div>
        `;
      }).join('');
      pFoods.querySelectorAll('[data-ds-food]').forEach((el) => {
        el.addEventListener('click', () => {
          const it = ALL_ITEMS.find((x) => x.id === el.dataset.dsFood);
          if (it) say(`奇鱼点评「${it.name}」：${it.line || '好吃！'}`, 3200, { force: true });
        });
      });

      // 3. Progressive Monthly Calendar Diary (奇鱼日记 · 渐进式日历，按日点开！)
      const now = new Date();
      const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      const firstDow = new Date(calYear, calMonth, 1).getDay();
      const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
      const memByIso = {};
      (rState.diaryLogs || []).forEach((lg) => {
        const key = lg.iso || todayIso;
        if (!memByIso[key]) memByIso[key] = [];
        memByIso[key].push(lg);
      });

      let calCells = '';
      for (let i = 0; i < firstDow; i++) calCells += '<div class="ds-cal-day empty"></div>';
      for (let d = 1; d <= daysInMonth; d++) {
        const iso = `${calYear}-${String(calMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        const isLocked = iso < QIYU_BIRTH_ISO || iso > todayIso;
        const isToday = iso === todayIso;
        const isSel = iso === selectedDiaryIso;
        const hasDot = !isLocked;
        calCells += `
          <button type="button" class="ds-cal-day ${isLocked ? 'locked' : ''} ${isToday ? 'today' : ''} ${isSel ? 'selected' : ''}" ${isLocked ? 'disabled' : `data-cal-iso="${iso}"`}>
            <span>${d}</span>
            ${hasDot ? '<span class="ds-cal-dot"></span>' : ''}
          </button>`;
      }

      // Build ONLY the selected day's diary sheet (lore-accurate: born 2026-12-02, Friends debut 2026-12-06!)
      if (selectedDiaryIso < QIYU_BIRTH_ISO) selectedDiaryIso = todayIso;
      const [sy, sm, sd] = selectedDiaryIso.split('-').map(Number);
      let secEntry;
      if (selectedDiaryIso === QIYU_BIRTH_ISO) {
        secEntry = { tag: '诞生纪念', kind: 'mem', text: '今天正式诞生在这个桌面世界啦！低头数了数，一共有六条 Q 弹的小腿，以后请多多关照～' };
      } else if (selectedDiaryIso === FRIENDS_DEBUT_ISO) {
        secEntry = { tag: '特别纪念', kind: 'mem', text: '哇！干贝、桶苹、乌球、珍石和小盒子今天也全部来到桌面世界啦，以后再也不孤单咯！' };
      } else {
        const pool = selectedDiaryIso < FRIENDS_DEBUT_ISO
          ? QIYU_SECRET_DIARIES.filter((e) => !e.friends)
          : QIYU_SECRET_DIARIES;
        const secIdx = (sy * 37 + sm * 13 + sd * 7) % pool.length;
        secEntry = pool[secIdx];
      }
      const dayLabel = selectedDiaryIso === todayIso ? `今天 · ${sm}月${sd}日` : `${sm}月${sd}日`;
      const dayMems = memByIso[selectedDiaryIso] || [];

      pDiary.innerHTML = `
        <div class="ds-cal-wrap">
          <div class="ds-cal-head">
            <button type="button" class="ds-cal-nav" id="ds-cal-prev" aria-label="上个月">‹</button>
            <span class="ds-cal-title">${calYear}年 ${calMonth + 1}月</span>
            <button type="button" class="ds-cal-nav" id="ds-cal-next" aria-label="下个月">›</button>
          </div>
          <div class="ds-cal-wk"><span>日</span><span>一</span><span>二</span><span>三</span><span>四</span><span>五</span><span>六</span></div>
          <div class="ds-cal-grid">${calCells}</div>
        </div>
        <div class="ds-diary-sheet">
          <div class="ds-diary-meta">
            <span>${dayLabel}</span>
            <span class="ds-diary-tag ${secEntry.kind === 'hint' ? 'hint' : ''}">${secEntry.tag}</span>
          </div>
          <div class="ds-diary-text">${secEntry.text}</div>
          ${dayMems.map((m) => `
            <div style="border-top:1px dashed #EFE4D4;padding-top:7px;margin-top:2px;">
              <div class="ds-diary-meta" style="margin-bottom:3px;"><span>互动记忆</span><span class="ds-diary-tag mem">${m.tag}</span></div>
              <div class="ds-diary-text">${m.text}</div>
            </div>
          `).join('')}
        </div>
      `;

      const prevBtn = document.getElementById('ds-cal-prev');
      const nextBtn = document.getElementById('ds-cal-next');
      if (prevBtn) prevBtn.addEventListener('click', () => {
        if (calYear < 2026 || (calYear === 2026 && calMonth <= 11)) return;
        calMonth--;
        if (calMonth < 0) { calMonth = 11; calYear--; }
        renderDossier();
      });
      if (nextBtn) nextBtn.addEventListener('click', () => {
        calMonth++;
        if (calMonth > 11) { calMonth = 0; calYear++; }
        renderDossier();
      });
      pDiary.querySelectorAll('[data-cal-iso]').forEach((b) => {
        b.addEventListener('click', () => {
          selectedDiaryIso = b.dataset.calIso;
          renderDossier();
        });
      });
    }
    window.__qiyuRefreshDossier = renderDossier;
    window.__qiyuRewardsApi = {
      getBagItems: () => (rState.bag || []).filter((b) => b && b.qty > 0).map((b) => {
        const meta = ALL_ITEMS.find((x) => x.id === b.id);
        return meta ? { id: b.id, qty: b.qty, name: meta.name, type: meta.type, meta } : null;
      }).filter(Boolean),
      consumeBagItem: (id, qty = 1) => {
        const entry = (rState.bag || []).find((b) => b.id === id);
        if (!entry || entry.qty < qty) return false;
        entry.qty -= qty;
        if (entry.qty <= 0) rState.bag = rState.bag.filter((b) => b !== entry);
        persist();
        renderBag();
        return true;
      },
      addBagItemById: (id, qty = 1) => {
        const meta = ALL_ITEMS.find((x) => x.id === id);
        if (!meta) return false;
        addBagItem(meta, qty);
        return true;
      },
      getBodyDye: () => rState.bodyDye || null,
      getItemMeta: (id) => ALL_ITEMS.find((x) => x.id === id) || null,
    };

    syncCareDom();
    renderQuests();
    renderShop();
    renderBag();
    renderDossier();
    renderUnlockedWardrobeChips();
  }

  global.initQiYuRewards = initQiYuRewards;
})(window);
