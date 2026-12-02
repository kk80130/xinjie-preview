// 内容与呈现分开保存，便于逐项核对研究假设、当前实现与待验证边界。
window.uiStoryDetails = {
  "course-process": {
    kicker: "课程与过程 / 制作记录",
    title: "从草图到可玩的界面",
    sections: [
      { title: "论文与作品", text: "论文题目为《“信界”交互设计与实现》，网站作品名为“信界”。You&I 保留为英文标识，延续你与我在同一界面中相互试探的关系。网站展示游戏的交互设计，并提供网页原型试玩。" },
      { title: "课程对应", text: "按方向九推进：信息架构与流程图、UI视觉系统、不少于八屏高保真核心界面、可运行原型与组件规范。交易步骤不能直接代替八屏高保真成果，具体终期标准以《执行PPT02》为准。" },
      { title: "当前与后续", text: "首页呈现双球，游戏独立进入，设计资料集中在关于作品。当前包含视觉状态实验、动效与可试玩网页原型；正式用户研究、设备表现与数值平衡仍待验证。" },
      { title: "AI 参与", text: "AI 辅助代码实现与文案草拟，视觉与内容由设计者审阅、调整。使用范围与修改过程保存在项目记录中。" }
    ]
  },
  "question-trust": {
    kicker: "研究命题 / 信任",
    title: "界面的表情，会改变你的判断吗？",
    sections: [
      { title: "候选假设", text: "暖色、圆角和舒缓节奏可能影响玩家的信任判断。这是需要验证的假设，目前没有用户研究结果。" },
      { title: "怎样比较", text: "保持对话文本、金额和选择一致，只改变一组视觉变量，比较玩家的选择与主观信任感。" },
      { title: "怎样解释", text: "同时询问判断理由，区分界面线索、文本内容与既有经验。颜色不能直接证明对方可信，也不等同于善恶。" }
    ]
  },
  "question-risk": {
    kicker: "研究命题 / 信息差",
    title: "看不见底牌，怎样获得判断的依据？",
    sections: [
      { title: "隐藏什么", text: "双方钱包、说法、成交价与担保倍率公开。对方物品的真实成色在要实拍或局末复盘时揭晓；公开钱包变化也可能让你反推成色。" },
      { title: "保留什么", text: "成交、要实拍、要担保、不买了与砍价提供不同的判断路径。要实拍会翻开这一件物品，其他真相留到局末复盘。" },
      { title: "怎样验证", text: "观察玩家能否解释自己的判断依据，以及哪些线索过弱或过强。测试目标是可推断性，不是让每个人猜中。" }
    ]
  },
  "question-cost": {
    kicker: "研究命题 / 决策代价",
    title: "已经投入以后，还愿意停下来吗？",
    sections: [
      { title: "代价的来源", text: "不买了有占用时间的代价；要实拍若没有拍穿，则需额外补偿卖家。担保把本单筹码翻倍，改口不卖也要赔付。" },
      { title: "原型的边界", text: "所有金额都是游戏货币，不接入真实支付。当前数值用于玩法验证，尚不能说明经济平衡已经成立。" },
      { title: "怎样验证", text: "观察玩家在不同倍率下的选择，并询问继续成交或退出的理由。一次成交不能证明一个人稳定地信任别人。" }
    ]
  },
  "visual-point": {
    kicker: "视觉系统 / 点",
    title: "两个点，两个立场",
    sections: [
      { title: "双方的位置", text: "珊瑚与青灰区分两个主体。双球相互牵引，各自旋转，靠近时仍保留不同的方向。" },
      { title: "视觉的落点", text: "双球是首页的视觉主体；开场和局部演示共用同一组模型。游戏中的联系人、消息与物品卡延续点、线与面的关系。" },
      { title: "辨认与操作", text: "文字与轮廓补充颜色的区别。后续测试将观察读者能否辨认当前位置、找到可点击的内容。" }
    ]
  },
  "visual-line": {
    kicker: "视觉系统 / 线",
    title: "靠近的轨迹",
    sections: [
      { title: "连接", text: "线从双球延伸到内容，让移动的点与展开的文字保持联系。它记录靠近的过程，不替双方作出判断。" },
      { title: "连接的边界", text: "两颗球共享连接，但保留不同的转向。线条表达关系的建立，不替玩家判断谁在说真话。" },
      { title: "观看与操作", text: "首页观看双球，点击开始游戏进入交易。规则与设计资料在关于作品中按需展开，不占据对局画面。" }
    ]
  },
  "visual-plane": {
    kicker: "视觉系统 / 面",
    title: "线索在这里展开",
    sections: [
      { title: "按需展开", text: "游戏保留当前物品、对话与选择；完整规则从问号打开，设计说明与测试计划放在关于作品。" },
      { title: "信息的载体", text: "同一块信息面可以是聊天消息、旧物卡，也可以是实拍或结算单。轮廓、字号和边界各自承担辨认、阅读和操作的任务。" },
      { title: "阅读与返回", text: "关闭详情后，回到原来的阅读位置。暂停动画时仍可阅读全部内容。" }
    ]
  },
  "animation-principles": {
    kicker: "动画设计 / 十二条原则",
    title: "让每个动作有准备、有结果、有连续性。",
    sections: [
      {
        title: "动作的因果",
        text: "十二条原则用于组织全站动作：开场、滚动、悬停、点击与展开收起都要有清楚的起止姿势、主从和节奏。按动作功能应用，不为凑齐效果而延迟操作。开场的生长、牵引和粒子冲击共用六秒时间轴。",
        items: [
          "挤压与拉伸：牵引时横向挤压、纵向作倒数变化，保持体积感，再以阻尼回弹。",
          "预备动作：线框成形后，用0.28秒向外蓄力，再进入0.52秒快速牵引。",
          "演出布局：双球保持对角关系，冲击前大字退出，跳过入口固定可见。"
        ]
      },
      {
        title: "连续与错峰",
        text: "主要姿势明确，次级变化连续计算，避免所有元素同时开始、同时停止。鼠标移出或滚动反向时，从当前姿势收束，不重置到起点；选择反馈先到，次要动作随后。",
        items: [
          "直接动作与关键姿势：成形、蓄力、接触和落位有明确时间点，线段与粒子连续推进。",
          "跟随与重叠：青灰球成形延迟0.12秒、回弹延迟0.09秒，碎粒落后于粒子前沿。",
          "缓入缓出：线头连续延伸，生长和牵引使用平滑曲线，回弹振幅逐步衰减。"
        ]
      },
      {
        title: "路径与节奏",
        text: "主动作承担张力，辅助动作补充方向。首页双球持续缓慢旋转，开场可主动播放；局部演示由动作与进度控件控制。暂停或减少动态时保留完整造型与操作。",
        items: [
          "弧线：粒子沿倾斜弧线扩散并转弯，连接沿曲线生长，球体经过轻微弧线落位。",
          "次要动作：生长线头、轨道碎片与粒子尾迹辅助主体，避免持续堆叠干扰。",
          "时间节奏：生长1.2秒，预备0.28秒，牵引0.52秒，随后回弹与收束，共6秒。"
        ]
      },
      {
        title: "力度与造型",
        text: "强视觉需要清晰结构。吸引力与设备上的流畅度仍需要实际观看反馈，不能仅凭原则应用判定。",
        items: [
          "夸张：放大主体尺度、牵引速度和粒子扩散，操作区域保持稳定。",
          "扎实造型：开场和首页共用同一球体投影、画布与旋转时钟，结束后连续衔接。",
          "吸引力：冷暖双主体、清晰轮廓与留白形成识别度；最终效果待体验反馈。"
        ]
      }
    ],
    facts: [{ label: "完整开场", value: "6秒" }, { label: "主体衔接", value: "同一组球体" }]
  },
  "flow-briefing": {
    "kicker": "交互流程 / 对局准备",
    "title": "先选一个人，再选自己的打算。",
    "sections": [
      {
        "title": "开始前",
        "text": "三位对手各有不同的交易风格；追问、镇定与留后手改变质疑费、担保次数或退出成本。双方从规则配置中的初始钱包开始。"
      },
      {
        "title": "本局安排",
        "text": "五单交易轮流当卖家；第一单的卖家随机。冷暖皮肤每局随机分配，只改呈现，不改经济规则。"
      },
      {
        "title": "保留边界",
        "text": "当前进度只在本页运行期间保留，刷新不会恢复上一局；这是本地规则对手，不是真人联机。"
      }
    ]
  },
  "flow-stake": {
    "kicker": "交互流程 / 挂出旧物",
    "title": "三件旧物，选一句描述。",
    "sections": [
      {
        "title": "自己知道的",
        "text": "卖家抽到三件旧物，能看到每件的真实成色与真相，再选择其中一件挂出。"
      },
      {
        "title": "对方看到的",
        "text": "买家只看到品类、描述档位与补充一句。描述可以如实，也可以说得比实际好；次、中、好分别为1、2、3。"
      },
      {
        "title": "成交价",
        "text": "最初按描述档位乘本单单位筹码报价。砍价可以降一档价格，但不会改变描述档位或真实成色。"
      }
    ]
  },
  "flow-contact": {
    "kicker": "交互流程 / 读一句话",
    "title": "语气也会留下线索。",
    "sections": [
      {
        "title": "观察",
        "text": "林谙稳健，程野激进，许默难读。对手措辞与回复时长带有概率性差异，不是见到某句话就能断言真假。"
      },
      {
        "title": "回应",
        "text": "买家可成交、要实拍、要担保或不买了；在做其他回应之前，也可先砍价一次。"
      },
      {
        "title": "时间",
        "text": "买家每次回应有8秒，超时视为不买了。离开标签页时暂停计时，回来后继续剩余时间。"
      }
    ]
  },
  "flow-trust": {
    "kicker": "交互流程 / 成交",
    "title": "合作有收益，胜负看双方差距。",
    "sections": [
      {
        "title": "卖家所得",
        "text": "成交后，卖家获得成交价乘本单单位筹码。"
      },
      {
        "title": "买家所得",
        "text": "买家的净变化等于物品价值减成交价；价值按规则配置的成色系数计算。高描述未必对应高价值。"
      },
      {
        "title": "视觉对照",
        "text": "暖色大圆角与冷色硬边是两组呈现条件，不代表对手善恶，也不改变底、价格或收益。"
      }
    ]
  },
  "flow-probe": {
    "kicker": "交互流程 / 要实拍",
    "title": "把这一件的真相摊开。",
    "sections": [
      {
        "title": "描述过头",
        "text": "说法高于底时，卖家赔付“说法减底再加规则赔付系数”乘本单单位筹码，交易作废。"
      },
      {
        "title": "描述属实",
        "text": "说法没有高于底时，照常成交，买家另付规则配置的单位筹码质疑费；追问特质使这笔费用减半。"
      },
      {
        "title": "只翻这一件",
        "text": "实拍只公开本单选中的物品。没有实拍的交易留到局末逐单复盘；钱包变化仍可能提供成色线索。"
      }
    ]
  },
  "flow-transfer": {
    "kicker": "交互流程 / 担保与砍价",
    "title": "价格可以谈，责任也可以加重。",
    "sections": [
      {
        "title": "要担保",
        "text": "倍率翻倍，卖家选择答应或改口不卖。改口按最近一次加码前的单位筹码赔付，本单结束。"
      },
      {
        "title": "次数",
        "text": "普通买家每单可要一次担保；镇定特质可要两次。每单重新从一倍开始。"
      },
      {
        "title": "先砍价",
        "text": "描述档位大于1时，买家在其他回应之前可砍价一次。卖家让价则价格降一档，不让则维持原价；之后继续回应。"
      }
    ]
  },
  "flow-cashout": {
    "kicker": "交互流程 / 不买了",
    "title": "退出，也是一笔有代价的选择。",
    "sections": [
      {
        "title": "主动退出",
        "text": "买家付规则配置比例的当前单位筹码给卖家，本单结束。留后手特质把费用降到四分之一份。"
      },
      {
        "title": "超时",
        "text": "回应时间用尽也按不买了处理，不会暗中替玩家成交。"
      },
      {
        "title": "余额边界",
        "text": "赔付以现有钱包为限，不出现负钱包；任何一方归零立即结束整局。所有货币均为游戏币。"
      }
    ]
  },
  "flow-settlement": {
    "kicker": "交互流程 / 结算与复盘",
    "title": "看清这一局，再换一种打法。",
    "sections": [
      {
        "title": "胜负",
        "text": "五单后比较双方公开钱包，多者胜，相同为平；破产则提前结束。每一单完成后即时显示公开收支。"
      },
      {
        "title": "共同增长",
        "text": "结算同时展示双方钱包合计相较开局的变化。共同获益与自己获胜是不同问题。"
      },
      {
        "title": "揭晓",
        "text": "复盘逐单列出旧物、说法、底、是否夸大、交易结果与资金变化，并解释对手的概率性破绽。新局重置钱包，不积累跨局经济。"
      }
    ]
  },
  "metrics-method": {
    kicker: "体验验证 / 统计口径",
    title: "关于这些记录",
    sections: [
      {
        title: "当前浏览器的记录",
        text: "本页数字只统计当前浏览器的体验，清理本地数据后可能丢失。静态展览仅保留本机记录；在有接收服务的版本中，设计者可在受保护的管理页查看汇总。",
        items: [
          "页面打开次数：首页、游戏和关于作品各初始化一次计一次，刷新也会增加。",
          "进入按钮次数：点击首页或关于作品中的开始游戏入口计一次，重复进入也会增加。",
          "开始对局数：实际启动一局计一次；仅展开准备页不计入。",
          "完成局数：实际进入统一结算计一次；中途离开不计入。",
          "完成率：完成局数÷开始对局数；未开始过对局时显示暂无数据。"
        ]
      },
      { title: "发送与保存", text: "在有接收服务的版本中，网站自动记录匿名访问、进入、开始、关键选择与结算，无需额外勾选。反馈正文仍在点击提交时发送；尚未送达时页面会明确提示，并在本机暂存后重试。历史本机记录不会自动补传。" },
      { title: "记录的边界", text: "后台不采集姓名、联系方式、浏览器指纹或隐藏心理值，也不持久保存IP或浏览器标识（UA）。只分配随机匿名会话编号。反馈正文由体验者主动填写，请勿包含个人信息。匿名会话不等于独立人数，开发核验记录不作为正式研究样本。" },
      { title: "怎样阅读", text: "这些数据用于发现入口与流程问题。收到反馈不等于已经完成正式研究，也不能据此证明视觉设计造成了选择变化。" }
    ]
  },
  "research-plan": {
    kicker: "研究计划 / 待测试",
    title: "还需要哪些测试",
    sections: [
      { title: "流程能否走通", text: "计划观察体验者选择对手、挂出旧物、回应交易并查看复盘，记录停顿、误操作和不理解的地方。正式样本尚未收集。" },
      { title: "视觉是否影响判断", text: "保持对话与规则一致，分别改变色调、圆角或节奏，再询问玩家的信任判断与风险感受。这是待确认的测试方案。" },
      { title: "留下测试记录", text: "记录参与者来源、设备、版本、时间与反馈，整理问题及修改前后的差异。测试方法和样本规模还需与指导老师确认。" }
    ],
    facts: [{ label: "正式研究样本", value: "待收集" }, { label: "视觉因果结论", value: "待验证" }]
  },
  "deliverable-scope": {
    kicker: "成果范围 / 当前与后续",
    title: "信界：从观看到对局",
    sections: [
      { title: "作品命名", text: "“信界”取自信任与界面。你看得见对话，却无法直接看清对方；成交、要实拍与担保，让信任的边界落在每次操作里。" },
      { title: "网页原型", text: "首页以双球为主视觉，点击开始游戏进入独立对局。轮流挂出旧物、判断描述、回应担保，最多五单后比较钱包并查看真相；背景与制作资料在关于作品中阅读。" },
      { title: "视觉语言", text: "双球的点、线与面延续到联系人、消息与物品卡。珊瑚和青灰区分双方，米白底色承接文字与聊天内容。" },
      { title: "后续制作", text: "最终游戏计划使用 Godot 4.x，适配电脑与手机。联机、云服务与生成式 AI 尚未接入，终期成果范围仍需与指导老师核对。" }
    ]
  }
};

// 深入阅读按“问题—检查方法—具体例子”组织，不把原型说明冒充研究结果。
(() => {
  const details = window.uiStoryDetails;
  const add = (id, title, sections, related, interactive) => {
    details[id] = { kicker: "深入阅读 / 工作笔记", title, sections, related, interactive };
  };
  add("method-variables", "一次只换一组线索", [
    { title: "固定项", text: "使用同一件旧物的描述、相同价格和相同操作；联系人、位置与呈现顺序也尽量保持一致。" },
    { title: "比较项", text: "先比较冷暖，再单独比较圆角或节奏。若同时改变三项，只能讨论整组界面的差异，不能归因于其中一种。" },
    { title: "看一组对照", text: "下面只改变消息的色调和轮廓，文字保持原样。这是设计演示，不是测试结果。" }
  ], ["method-observe", "method-boundary"], "comparison");
  add("method-observe", "先记录发生了什么", [
    { title: "走一次任务", text: "请体验者找到入口、开始一局、完成一单交易并查看复盘。先不解释按钮，让停顿和误解自然出现。" },
    { title: "记下原话", text: "把“在描述处停了多久”“点了哪个按钮”和“他说为什么这样选”分开记录。观察事实与设计者解释分栏保存。" },
    { title: "回访问题", text: "可以问：你刚才看了哪些线索？这个结果和预期哪里不同？避免问“是不是暖色让你更信任”。" }
  ], ["method-variables", "method-evidence"]);
  add("method-boundary", "看起来亲近，并不证明安全", [
    { title: "视觉的限度", text: "暖色与圆角能表达靠近，却不能证明诚意。冷色也不等于恶意；对话、先前经验与设备环境都可能参与判断。" },
    { title: "不急着下结论", text: "一次成交不能说明一个人稳定地信任别人。匿名会话不是独立人数，少量体验反馈不能直接构成视觉因果证据。" }
  ], ["method-observe", "method-variables"]);
  add("form-shape", "点：保留两个主体", [
    { title: "造型", text: "双球共享线框结构，保留珊瑚与青灰两种轮廓。大小与靠近程度承担关系表达，不能挤压文字或覆盖可操作区域。" },
    { title: "辨认检查", text: "遮去颜色再看：两个轮廓仍能辨认，连线起点仍可找到。小屏时先减少细线密度，再调整模型大小。" }
  ], ["form-connection", "form-hierarchy"]);
  add("form-connection", "线：连接两个主体", [
    { title: "连续关系", text: "连接从双球两端共同生长，交汇后形成完整曲线。双方各自旋转，连线随之改变，让关系始终可见。" },
    { title: "画面检查", text: "线框和轨道不能遮挡标题与操作区。窄屏、窗口缩放与开场收束时，两个主体和开始游戏入口都应保持可见。" }
  ], ["form-shape", "motion-interaction"]);
  add("form-hierarchy", "面：先判断，再深入", [
    { title: "体验层", text: "首页留下双球和游戏入口，对局围绕当前物品与下一步选择组织。消息、旧物卡、担保与结算各自使用能辨认的载体。" },
    { title: "资料层", text: "关于作品集中规则、设计和测试方法。点击展开具体内容，面包屑说明当前位置，关闭后回到原来的资料位置。" },
    { title: "小屏检查", text: "标题、画面与控制器不能相互遮挡。细节多时允许纵向阅读，不能把所有内容缩成难辨的小字。" }
  ], ["form-connection", "method-observe"]);
  const principleGroups = [
    ["motion-cause", "预备、挤压与演出布局", "明显靠近前，用小幅反向姿势交代方向；接触时保留体积感。主体和操作入口先被看清，装饰让开。", "检查：点击是否立即有状态反馈？预备是否拖慢操作？挤压后两个主体还能辨认吗？"],
    ["motion-continuity", "关键姿势、跟随与缓入缓出", "明确进入、保持和退出姿势；次要部件晚一点跟随。从当前姿势继续，快速移出时不重置，也不排队重播。", "检查：反复移入移出、连续点击不同选项、反向滚动时，有没有突然跳回起点？"],
    ["motion-rhythm", "弧线、次要动作与时间节奏", "主动作先解释变化，次要动作帮助看清方向。弧线依据运动目的使用；阅读停下时，装饰不能继续抢占注意。", "检查：文字是否有足够稳定的阅读时间？小屏是否同时绘制过多细线？暂停后是否仍能操作？"],
    ["motion-character", "夸张、扎实造型与吸引力", "夸张用在需要被看见的关系变化上；同一球体在首页、开场和局部演示中保持造型逻辑。视觉识别需要真实观看来判断。", "检查：大屏与小屏是否仍有完整轮廓？演示窗口是否裁去关键姿势？装饰是否盖住内容？"]
  ];
  principleGroups.forEach(([id, title, text, check]) => add(id, title, [{ title: "动作安排", text }, { title: "验收问题", text: check }], ["motion-interaction", "animation-principles"]));
  add("motion-interaction", "进入、保持、退出", [
    { title: "进入", text: "指针靠近或焦点进入时，先让操作目标明确，再让局部装饰牵引。触屏通过点击得到明确状态，不能依赖悬停才读到信息。" },
    { title: "保持", text: "保持命中区域和文字位置稳定。若选择发生改变，状态先响应，辅助动作随后；不能每次移动都重新开始预备。" },
    { title: "退出", text: "从当前姿势收束。失去焦点、离开画面或关闭详情后清除悬停；暂停与减少动态使用清楚的静止姿势。" }
  ], ["motion-continuity", "motion-rhythm"], "poses");
  add("rule-information", "先分清看得见与看不见", [
    { title: "公开", text: "双方钱包、交易次数、当前倍率、价格与卖家的描述公开。你当卖家时知道自己三件旧物的真实成色。" },
    { title: "未翻开的部分", text: "买家不会直接看到对方的底、诈唬标记或破绽标签；要实拍时翻开这一件，局末再看完整复盘。公开的钱包变化可能让人反推成色，这是现有规则的边界。" },
    { title: "对象", text: "对手使用本地规则与带种子的随机数决策，不接大模型、不是真人联机，也不涉及真实支付。" }
  ], ["rule-actions", "rule-settlement"]);
  add("rule-actions", "一次操作，留下什么", [
    { title: "挂出", text: "三件旧物选一件，再选描述档位。描述高于真实成色就是夸大；对手只能根据公开描述、历史被拍穿次数和自身风格决定。" },
    { title: "买家回应", text: "成交、要实拍、要担保、不买了各有代价；先砍价是次级动作，每单一次且不能在档位1时使用。" },
    { title: "倍率与价格", text: "担保只改变倍率，砍价只改变成交价档位。实拍判断仍比较原说法与真实成色，不会因为让价就变成诚实。" }
  ], ["rule-settlement", "rule-information"]);
  add("rule-settlement", "一单的变化，一局的结果", [
    { title: "成交", text: "设底为b、成交价档位为p、单位筹码为u：卖家增加p×u，买家增加(价值系数×b−p)×u。其他动作按实拍、担保或退出规则结算。" },
    { title: "胜负", text: "双方从规则配置的初始钱包起步，五单后比较钱包。任一方归零提前结束；每局结束展示共同增长和逐单真相。" },
    { title: "下一局", text: "重新开局重置初始钱包。当前没有跨局经济、真实支付或收益承诺；模拟与实际体验是两种不同验证。" }
  ], ["rule-actions", "method-boundary"]);
  add("method-evidence", "记录能说明什么", [
    { title: "证据分层", text: "运行截图证明当时的画面；提交记录证明一次提交；完成记录证明一次到达结算。它们不自动证明易用、好看或研究假设成立。" },
    { title: "留一条可复查的问题", text: "写明版本、设备、操作顺序、看到的结果与预期，再附截图。一次修复之后重复同一路径，区分已操作与已验证。" },
    { title: "避免误读数字", text: "开发核验不混入正式样本；重复浏览不当作独立人数。反馈用于定位问题，正式研究仍需明确招募、任务与分析方法。" }
  ], ["method-iteration", "method-observe"]);
  add("method-iteration", "每次修改都留下比较依据", [
    { title: "先定一个问题", text: "例如“手机看不全动作”，先明确尺寸、关键姿势与控制器可达的完成标准，再决定调整画布、构图还是窗口高度。" },
    { title: "保留版本", text: "改动前保存可返回的版本，改后复测原问题与受影响的入口。视觉观感、流程正确与设备性能分开验收。" },
    { title: "再让人体验", text: "把修复后的版本交回体验者，收集是否解决原问题和新出现的问题，不把设计者自己的判断当作全部验收。" }
  ], ["method-evidence", "research-plan"]);

  const roots = Object.keys(details).filter((id) => !id.startsWith("method-") && !id.startsWith("form-") && !id.startsWith("motion-") && !id.startsWith("rule-"));
  for (const id of roots) {
    const root = details[id];
    let targets = ["method-evidence", "method-iteration"];
    if (id.startsWith("question-") || id === "research-plan") targets = ["method-variables", "method-observe", "method-boundary"];
    if (id.startsWith("visual-")) targets = ["form-shape", "form-connection", "form-hierarchy"];
    if (id === "animation-principles") targets = principleGroups.map((group) => group[0]);
    if (id.startsWith("flow-")) targets = ["rule-information", "rule-actions", "rule-settlement"];
    root.children = root.sections.map((section, index) => {
      const branch = `${id}/part-${index + 1}`;
      details[branch] = { kicker: root.kicker, title: section.title, sections: [section], children: targets.map((target) => ({ id: target, label: details[target].title })), related: [id] };
      return { id: branch, label: section.title, note: section.text };
    });
    root.related = targets;
  }
})();

;
(() => {
  "use strict";
  // 只有 Node 入口提供接收服务，静态展览继续使用已有的本机记录。
  if (!document.documentElement.hasAttribute("data-recording-service")) {
    const localCopy = [
      [".recording-disclosure p", "静态展览的体验记录和反馈保存在当前浏览器。"],
      [".feedback-notice", "反馈保存在当前浏览器，可从本机记录中导出。请勿填写个人信息。"],
      ["#storyFeedback [type=submit]", "保存到本机"],
      ["[data-records-status]", "当前为静态展览。"]
    ];
    for (const [selector, text] of localCopy) {
      const node = document.querySelector(selector);
      if (node) node.textContent = text;
    }
    return;
  }
  const queueKey = "ui-records-pending-v1", sessionKey = "ui-records-session-v1";
  const randomId = () => globalThis.crypto?.randomUUID?.() || `r-${Date.now()}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
  let sessionId = randomId(), pending = [], persisted = true, online = false, sending = false, timer = 0;
  let visitSent = false, healthChecked = false;
  const completedIds = new Set();
  try {
    sessionId = sessionStorage.getItem(sessionKey) || sessionId;
    sessionStorage.setItem(sessionKey, sessionId);
  } catch { /* 无法持久化时仍允许本页使用，状态提示不承诺跨页保存。 */ }
  try {
    const saved = JSON.parse(localStorage.getItem(queueKey) || "[]");
    if (Array.isArray(saved)) pending = saved.filter((item) => item && typeof item.id === "string" &&
      (item.type === "feedback" || item.sessionId === sessionId) && Date.now() - Date.parse(item.occurredAt) < 7 * 86400000).slice(-300);
  } catch { persisted = false; }
  function save() {
    try { localStorage.setItem(queueKey, JSON.stringify(pending)); persisted = true; } catch { persisted = false; }
  }
  function status() {
    const text = pending.length ? `有 ${pending.length} 条记录等待送达。${persisted ? "已在本机暂存。" : "请保持此页面打开。"}` :
      online ? "匿名体验记录自动保存；反馈在提交时发送。" : healthChecked ? "接收服务暂不可用，未送达记录会暂存并重试。" : "正在连接记录服务。";
    document.querySelectorAll("[data-records-status]").forEach((node) => { node.textContent = text; });
  }
  function requestRetry(delay = 8000) {
    clearTimeout(timer);
    if (pending.length && !document.hidden) timer = setTimeout(flush, delay);
  }
  async function flush() {
    if (sending) return;
    sending = true;
    let failed = false;
    try {
      while (pending.length) {
        const record = pending[0];
        let response;
        try {
          response = await fetch("/api/records", { method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify(record), signal: AbortSignal.timeout(6500), credentials: "same-origin" });
        } catch { online = false; failed = true; break; }
        if (response.ok) {
          online = true; completedIds.add(record.id);
          if (pending[0]?.id === record.id) pending.shift();
          else pending = pending.filter((item) => item.id !== record.id);
          save();
          document.dispatchEvent(new CustomEvent("ui-record-saved", { detail: { id: record.id, type: record.type } }));
        } else {
          online = false; failed = true;
          // 暂时错误保留原ID重试；确定无效的记录单独标明，不阻塞后续有效反馈。
          if ([400, 413, 415, 422].includes(response.status)) {
            pending = pending.filter((item) => item.id !== record.id); save();
            document.dispatchEvent(new CustomEvent("ui-record-rejected", { detail: { id: record.id } }));
            continue;
          }
          break;
        }
      }
    } finally {
      sending = false; status();
      if (failed && pending.length) requestRetry();
    }
  }
  function enqueue(type, data = {}, matchId = "", id = randomId()) {
    const record = { id, sessionId, type, occurredAt: new Date().toISOString(), data, ...(matchId ? { matchId } : {}) };
    if (!pending.some((item) => item.id === id) && !completedIds.has(id)) {
      if (pending.length >= 300) {
        const discard = pending.findIndex((item) => item.type !== "feedback");
        if (discard >= 0) pending.splice(discard, 1);
        else return null;
      }
      pending.push(record); save(); status();
    }
    return id;
  }
  function track(type, data = {}, matchId = "") {
    if (enqueue(type, data, matchId)) void flush();
  }
  function startVisit() {
    if (!visitSent) { visitSent = true; track("visit"); }
  }
  document.addEventListener("click", (event) => {
    if (event.target.closest("[data-prepare-match], [data-game-entry]")) track("entry");
    const choice = event.target.closest("[data-scene-choice]");
    if (choice) track("choice", { source: "narrative", choice: choice.dataset.sceneChoice });
  }, { capture: true });
  document.addEventListener("ui-match-event", ({ detail }) => {
    if (!detail?.matchId) return;
    if (detail.type === "match_start") {
      const data = {};
      // 显式挑选公开实验条件；不把规则层的内部状态整体送入记录端。
      for (const key of ["opponent", "trait", "skin"]) if (detail[key] !== undefined) data[key] = detail[key];
      track("match_start", data, detail.matchId);
    }
    if (["player_card", "player_response"].includes(detail.type) && detail.action)
      track("choice", { source: "match", choice: detail.action, round: detail.round }, detail.matchId);
    if (detail.type === "settlement") {
      const data = {};
      for (const key of ["rounds", "wallet", "pending", "locked", "deals", "opponentWallet", "outcome", "bluffsCaught"])
        if (detail.summary?.[key] !== undefined) data[key] = detail.summary[key];
      track("settlement", data, detail.matchId);
    }
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) clearTimeout(timer); else void flush();
  });
  document.addEventListener("site-mode-change", status);
  window.addEventListener("online", () => void flush());
  window.uiRecords = {
    async sendFeedback(data, retryId) {
      const id = enqueue("feedback", data, "", retryId || randomId());
      if (!id) return { state: "full", persisted };
      await flush();
      return { id, state: completedIds.has(id) ? "sent" : pending.some((item) => item.id === id) ? "pending" : "rejected", persisted };
    },
    retry: () => { void flush(); },
    getStatus: () => ({ enabled: true, online, pending: pending.length, persisted })
  };
  status();
  fetch("/api/health", { signal: AbortSignal.timeout(4000) }).then((response) => response.ok ? response.json() : null)
    .then((health) => { healthChecked = true; online = health?.recording === true; status(); })
    .catch(() => { healthChecked = true; online = false; status(); });
  startVisit();
  if (pending.length) void flush();
})();

;
(() => {
  "use strict";
  const root = document.documentElement;
  // 变体按信息用途和动作次序分配，不随机改变操作的含义。
  const cues = {
    tick: { clips: ["key-light", "key-dry"], gain: .18, priority: 1 },
    navigation: { clips: ["ui-step"], gain: .2, priority: 2 },
    palette: { clips: ["tap-soft"], gain: .2, priority: 2 },
    pose: { clips: ["tap-soft"], gain: .18, priority: 2 },
    "card-prepare": { clips: ["key-body"], gain: .2, priority: 2 },
    confirm: { clips: ["ui-press"], gain: .32, priority: 3 },
    ack: { clips: ["ui-confirm"], gain: .34, priority: 4 },
    settle: { clips: ["ui-notice"], gain: .42, priority: 5 },
    card: { clips: ["paper-swipe"], gain: .28, priority: 4, tempo: true },
    message: { clips: ["message-soft", "ui-confirm"], gain: .28, priority: 2 },
    open: { clips: ["ui-open"], gain: .26, priority: 3 },
    back: { clips: ["ui-close"], gain: .22, priority: 3 },
    close: { clips: ["ui-close"], gain: .21, priority: 3 },
    pause: { clips: ["key-dry"], gain: .17, priority: 3 },
    error: { clips: ["ui-error"], gain: .34, priority: 5 },
    "response-land": { clips: ["tap-soft", "key-body"], gain: .12, priority: 1 },
    "motion-prepare": { clips: ["brush-soft"], gain: .12, priority: 1 },
    "motion-pull": { clips: ["ui-radiate", "ui-tap"], gain: .22, priority: 2, tempo: true },
    "motion-land": { clips: ["ui-press"], gain: .24, priority: 2 },
    "motion-follow": { clips: ["key-light"], gain: .1, priority: 1 },
    "motion-settle": { clips: ["brush-soft"], gain: .17, priority: 1, tempo: true },
    "scroll-enter": { clips: ["paper-swipe"], gain: .12, priority: 1, scroll: true, tempo: true },
    "scroll-expand": { clips: ["key-light", "key-body", "key-dry"], gain: .12, priority: 1, scroll: true },
    "scroll-retract": { clips: ["brush-soft"], gain: .1, priority: 1, scroll: true, tempo: true },
    "scroll-leave": { clips: ["ui-close"], gain: .1, priority: 1, scroll: true }
  };
  let context = null, master = null, loading = null, ready = false;
  let loadFailed = false, unsupported = false, lastLoadAt = -Infinity, resumePending = null, wheelResumeAttempted = false;
  let lastName = "", lastScrollAt = -Infinity, lastDirection = 0;
  let played = 0, scrollPlayed = 0;
  let contextTransition = null, pageDormant = false;
  const buffers = new Map(), clipPeaks = new Map(), voices = new Set(), lastEvents = new Map(), variants = new Map();
  const clipNames = [...new Set(Object.values(cues).flatMap((cue) => cue.clips))];
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  const now = () => performance.now();
  const matchScope = (scope) => /^match(?:$|[-:])/.test(scope);
  const state = () => unsupported ? "unsupported" : document.hidden || pageDormant ? "paused" : loadFailed ? "error" : !ready ? "loading" : context?.state === "running" ? "on" : "waiting";
  function publishState() {
    root.dataset.audioState = state();
    root.dataset.audioContext = context?.state || "uninitialized";
    if (context?.state === "running") wheelResumeAttempted = false;
  }
  function stopVoice(voice) {
    if (voice.stopping) return;
    voice.stopping = true;
    // 被撤回的声音立即交还活动槽，尾部淡出独立完成，不挤占后续有效操作。
    voices.delete(voice);
    const at = context.currentTime;
    if (voice.start > at) {
      voice.gain.gain.cancelScheduledValues(at);
      try { voice.source.stop(at); } catch { /* 尚未起声的动作直接撤回，不留下短促漏音。 */ }
      return;
    }
    voice.gain.gain.cancelScheduledValues(at);
    voice.gain.gain.setValueAtTime(voice.gain.gain.value, at);
    voice.gain.gain.linearRampToValueAtTime(0, at + .018);
    try { voice.source.stop(at + .022); } catch { /* 已自然结束的声音无需再次停止。 */ }
  }
  function stopAll(scrollOnly = false) {
    for (const voice of voices) if (!scrollOnly || voice.scroll) stopVoice(voice);
  }
  function cancel(scope) {
    if (!scope) return;
    for (const voice of voices) if (voice.scope === scope || voice.scope.startsWith(`${scope}:`)) stopVoice(voice);
    for (const key of lastEvents.keys()) if (key.startsWith(`${scope}|`) || key.startsWith(`${scope}:`)) lastEvents.delete(key);
  }
  async function loadBank() {
    const response = await fetch("assets/shapeforms-ui.bank?v=20261104-shapeforms");
    if (!response.ok) throw new Error("声音资源未载入");
    const data = await response.arrayBuffer();
    const bytes = new Uint8Array(data);
    if (bytes.length < 12 || new TextDecoder().decode(bytes.subarray(0, 8)) !== "UIASFX02") throw new Error("声音资源格式不匹配");
    const length = new DataView(data).getUint32(8, true), start = 12 + length;
    if (start > data.byteLength) throw new Error("声音资源不完整");
    const manifest = JSON.parse(new TextDecoder().decode(bytes.subarray(12, start)));
    if (manifest.version !== 2 || manifest.library !== "Shapeforms Audio Free Sound Effects" || manifest.encoding !== "xorshift32-v1") throw new Error("声音资源版本不匹配");
    const decoded = await Promise.all(clipNames.map(async (name) => {
      const clip = manifest.clips[name];
      if (!clip || !Number.isInteger(clip.offset) || !Number.isInteger(clip.length) || clip.offset < 0 || clip.length < 44 || start + clip.offset + clip.length > data.byteLength) throw new Error("声音片段不完整");
      if (!Number.isFinite(clip.peakSeconds) || clip.peakSeconds < 0 || clip.peakSeconds > clip.durationSeconds) throw new Error("声音强调点无效");
      if (!Number.isFinite(clip.durationSeconds) || clip.durationSeconds <= 0 || !Number.isInteger(clip.maskSeed) || clip.maskSeed <= 0 || clip.maskSeed > 0xffffffff) throw new Error("声音片段元数据无效");
      const packed = bytes.subarray(start + clip.offset, start + clip.offset + clip.length);
      const wav = new Uint8Array(clip.length);
      let seed = clip.maskSeed >>> 0;
      // 每片独立还原，避免把散装WAV直接放入公开资源；该包装不承担安全加密用途。
      for (let index = 0; index < packed.length; index++) {
        seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; seed >>>= 0;
        wav[index] = packed[index] ^ (seed & 255);
      }
      return [name, await context.decodeAudioData(wav.buffer), clip.peakSeconds];
    }));
    decoded.forEach(([name, buffer, peak]) => { buffers.set(name, buffer); clipPeaks.set(name, peak); });
    ready = true;
  }
  function play(name, detail = {}) {
    const cue = cues[name];
    // 未准备好的旧操作直接丢弃，资源载入后不补播过去的点击或滚动。
    if (!cue || !ready || document.hidden || pageDormant || context?.state !== "running") return false;
    const at = now();
    const scope = detail.scope || (cue.scroll ? "scroll" : name);
    const eventKey = `${scope}|${name}`;
    if (at - (lastEvents.get(eventKey) ?? -Infinity) < (detail.cooldownMs ?? 70)) return false;
    if (matchScope(scope)) {
      if (name === "settle") {
        // 同一结算批次里的消息、点击和结果只保留主落点，不叠成三层提示。
        for (const voice of voices) if (matchScope(voice.scope)) stopVoice(voice);
      } else if ([...voices].some((voice) => matchScope(voice.scope) && voice.name === "settle")) return false;
    }
    if (cue.scroll) {
      const direction = detail.direction || 0;
      if (direction && lastDirection && direction !== lastDirection) stopAll(true);
      lastDirection = direction;
      if (at - lastScrollAt < clamp(detail.intervalMs || 380, 280, 480)) return false;
    }
    if (cue.priority > 1) stopAll(true);
    const count = variants.get(name) || 0;
    const selectedVariant = typeof detail.variant === "string" ? { incoming: 0, transaction: 1, enter: 0 }[detail.variant] : detail.variant;
    const index = Number.isFinite(selectedVariant) ? Math.abs(Math.trunc(selectedVariant)) : count;
    const clip = cue.clips[index % cue.clips.length], buffer = buffers.get(clip);
    if (!buffer) return false;
    // 一帧跨过多项只保留当前声；高优先级操作可以替代仍在收束的滚动声。
    if (cue.scroll) stopAll(true);
    if (voices.size >= 4) {
      const oldest = [...voices].sort((a, b) => a.priority - b.priority || a.start - b.start)[0];
      if (oldest.priority > cue.priority) return false;
      stopVoice(oldest);
    }
    const source = context.createBufferSource(), gain = context.createGain();
    const tempo = cue.tempo && detail.durationMs > 0 ? clamp(buffer.duration * 1000 / detail.durationMs, .88, 1.18) : 1;
    const rate = clamp(tempo * (detail.rate || 1) * [1, .98, 1.025][index % 3], .86, 1.2);
    source.buffer = buffer; source.playbackRate.value = rate;
    // 用实测能量强调点对齐动作落点，而不是把文件起点机械对齐按钮点击。
    const accent = clamp(Number(detail.accentMs) || 0, 0, 600) / 1000;
    const start = context.currentTime + Math.max(matchScope(scope) && cue.priority < 5 ? .012 : 0, accent - clipPeaks.get(clip) / rate);
    // 短动作可以收尾，但不能在声音自身的强调点之前把片段截断。
    const duration = Math.min(buffer.duration / rate, detail.durationMs > 0 ?
      Math.max(.06, detail.durationMs / 1000 + .07, clipPeaks.get(clip) / rate + .035) : Infinity);
    const end = start + duration, level = cue.gain * clamp(detail.gain || 1, .45, 1.25);
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(level, Math.min(end, start + .003));
    gain.gain.setValueAtTime(level, Math.max(start + .003, end - .016));
    gain.gain.linearRampToValueAtTime(0, end);
    source.connect(gain); gain.connect(master);
    const voice = { source, gain, name, scope, priority: cue.priority, start, scroll: Boolean(cue.scroll), stopping: false };
    voices.add(voice);
    source.onended = () => { voices.delete(voice); source.disconnect(); gain.disconnect(); };
    source.start(start); source.stop(end + .002);
    lastEvents.set(eventKey, at); variants.set(name, count + 1);
    if (lastEvents.size > 64) lastEvents.delete(lastEvents.keys().next().value);
    lastName = name; played++;
    if (cue.scroll) { lastScrollAt = at; scrollPlayed++; }
    root.dataset.audioLastCue = name;
    root.dataset.audioLastClip = clip; root.dataset.audioAccentMs = String(Math.round(accent * 1000));
    root.dataset.audioPlayed = String(played); root.dataset.audioScrollPlayed = String(scrollPlayed);
    return true;
  }
  function requestResume(fromGesture = false) {
    if (!context || context.state === "running" || document.hidden || pageDormant) return;
    // 自动播放可能让resume一直等待；真实操作必须能重新调用，不能被旧Promise锁住。
    if (resumePending && !fromGesture) return;
    try {
      const pending = Promise.resolve(context.resume());
      resumePending = pending;
      void pending.then(() => {
        publishState();
        if (document.hidden || pageDormant) void reconcileContext();
      }, () => { publishState(); }).finally(() => { if (resumePending === pending) resumePending = null; });
    } catch { publishState(); }
  }
  function prepareAudio() {
    if (unsupported) return;
    try {
      if (!context) {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!Audio) { unsupported = true; publishState(); return; }
        context = new Audio(); master = context.createGain(); master.gain.value = 1.2; master.connect(context.destination);
        context.addEventListener("statechange", publishState);
      }
    } catch { unsupported = true; publishState(); return; }
    if (!ready && !loading && (!loadFailed || now() - lastLoadAt >= 800)) {
      loadFailed = false; lastLoadAt = now();
      // 解码与自动播放许可分开完成，网络就绪后普通操作即可直接使用音效。
      loading = loadBank().catch(() => { loadFailed = true; }).finally(() => { loading = null; publishState(); });
    }
    requestResume(); publishState();
  }
  function reconcileContext() {
    if (!context) return Promise.resolve();
    if (contextTransition) return contextTransition;
    if (!document.hidden && !pageDormant) { requestResume(); publishState(); return Promise.resolve(); }
    if (context.state !== "running") { publishState(); return Promise.resolve(); }
    // 只等待后台暂停；回前台时按最新可见性恢复，不等待可能被浏览器拦住的resume。
    contextTransition = context.suspend().catch(() => {}).finally(() => {
      contextTransition = null;
      if (!document.hidden && !pageDormant) requestResume();
      publishState();
    });
    return contextTransition;
  }
  function unlockOnInteraction(event) {
    if (document.hidden || pageDormant) return;
    if (ready && context?.state === "running") return;
    prepareAudio();
    // 捕获阶段同步解锁，原有按钮/滑动随后照常处理，不增加确认步骤。
    const retry = event.type !== "wheel" || !wheelResumeAttempted;
    if (event.type === "wheel") wheelResumeAttempted = true;
    requestResume(retry);
  }
  for (const type of ["pointerdown", "pointerup", "touchend", "click", "keydown", "wheel"]) {
    document.addEventListener(type, unlockOnInteraction, { capture: true, passive: true });
  }
  document.addEventListener("ui-sound", ({ detail }) => {
    // 部分内嵌页面会转发操作而不转发原指针事件，语义动作也保留同一次解锁机会。
    if (!ready || context?.state !== "running") { prepareAudio(); requestResume(true); }
    play(detail?.name, detail);
  });
  document.addEventListener("ui-sound-cancel", ({ detail }) => cancel(detail?.scope));
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopAll();
    // 返回时只恢复音频上下文，不重播离开期间的事件。
    else publishState();
    void reconcileContext();
  });
  window.addEventListener("pagehide", () => { pageDormant = true; stopAll(); void reconcileContext(); });
  window.addEventListener("pageshow", () => { pageDormant = false; void reconcileContext(); });
  let navigationAt = -Infinity, inlineScopeIndex = 0;
  const inlineStates = new WeakMap(), inlineScopes = new WeakMap();
  document.addEventListener("click", (event) => {
    if (event.target.closest?.("[data-view-target]")) navigationAt = now();
  }, { capture: true });
  document.addEventListener("toggle", (event) => {
    const detail = event.target;
    if (!detail.matches?.("details.chapter-more, details.system-details, details.mobile-chapter-menu, details[data-sound-details]")) return;
    const open = Boolean(detail.open), previous = inlineStates.get(detail) ?? false;
    inlineStates.set(detail, open);
    if (open === previous || !open && now() - navigationAt < 120) return;
    let scope = inlineScopes.get(detail);
    if (!scope) { scope = `inline:${++inlineScopeIndex}`; inlineScopes.set(detail, scope); }
    cancel(scope);
    play(open ? "open" : "close", { scope });
  }, { capture: true });
  document.addEventListener("click", (event) => {
    const target = event.target.closest?.("[data-view-target],#motionToggle,[data-object-reveal]");
    if (!target || target.disabled) return;
    if (target.id === "motionToggle") {
      cancel("study"); cancel("scroll");
      play(document.documentElement.classList.contains("visual-paused") ? "pause" : "tick");
    } else if (target.matches("[data-object-reveal]")) {
      cancel("object-study");
      play(target.getAttribute("aria-pressed") === "true" ? "open" : "close", { scope: "object-study" });
    } else play("navigation");
  });
  document.addEventListener("change", (event) => {
    if (event.target.matches('input[type="range"],input[type="radio"]')) play("tick");
  });
  window.uiSiteAudio = Object.freeze({
    play, cancel,
    get status() { return { enabled: true, ready, state: state(), contextState: context?.state || "uninitialized", activeVoices: voices.size, played, scrollPlayed, lastCue: lastName, clips: buffers.size }; }
  });
  prepareAudio();
})();

;
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (typeof define === 'function' && define.amd) define([], function () { return api; });
  root.uiMatchContent = api;
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function freeze(value) {
    if (value && typeof value === 'object' && !Object.isFrozen(value)) {
      Object.values(value).forEach(freeze); Object.freeze(value);
    }
    return value;
  }
  function item(id, name, iconPath, sampleIds, descriptions, truths) {
    return { id, name, iconId: id, iconPath, sampleIds,
      descriptions: { 1: descriptions[0], 2: descriptions[1], 3: descriptions[2] },
      truths: { 1: truths[0], 2: truths[1], 3: truths[2] } };
  }
  function lines(texts, sampleIds, delayMs) {
    return texts.map(text => ({ text, honest: 5, bluff: 5, delayMs: delayMs.slice(), sampleIds: sampleIds.slice() }));
  }
  function offer(text, signal, delayMs, sampleIds) {
    return { text, signal, honest: signal ? 3 : 7, bluff: signal ? 7 : 3, delayMs, sampleIds };
  }

  // sampleIds 指向已采集的表达与品类依据；三档均为游戏创作，不是原物品的检验结论。
  const items = [
    item('camera', '胶片相机', 'M5 10h5l2-4h12l2 4h5v19H5Z M18 13a6 6 0 1 0 0 12 6 6 0 0 0 0-12 M8 13h3 M25 13h3',
      ['P033', 'P034', 'P035'],
      ['按有小毛病估，别按全新收', '机身有磨痕，拍照正常', '边角没掉漆，快门测光正常'],
      ['快门常卡，测光读数不稳', '边角掉漆，快门测光正常', '功能测试正常，镜头清透']),
    item('phone', '旧手机', 'M11 3h14v30H11Z M15 6h6 M16 29h4 M14 10h8v15h-8Z',
      ['P001', 'P013', 'P014'],
      ['按有小毛病估，别按全新收', '边框有碰痕，屏幕能用', '边框没掉漆，触控充电正常'],
      ['屏幕摔伤，触控经常乱跳', '边框掉漆，触控充电正常', '屏幕无明显划痕，功能正常']),
    item('keyboard', '机械键盘', 'M3 10h30v17H3Z M7 14h2m3 0h2m3 0h2m3 0h2m3 0h2 M7 18h2m3 0h2m3 0h2m3 0h2m3 0h2 M9 23h18',
      ['P010', 'P006'],
      ['按有小毛病估，别按全新收', '键帽有磨痕，按键都能用', '键帽没有磨亮，各键正常'],
      ['进过液体，有几个键不灵', '键帽磨亮，按键触发正常', '键帽干净，各键测试正常']),
    item('monitor', '显示器', 'M4 5h28v21H4Z M7 8h22v15H7Z M18 26v6 M11 32h14',
      ['P009', 'P040'],
      ['按有小毛病估，别按全新收', '边框有磨痕，画面正常', '边框没有划痕，显示正常'],
      ['显示不稳定，偶尔闪屏', '边框有划痕，显示接口正常', '显示稳定，接口配线齐全']),
    item('headphones', '头戴耳机', 'M6 22v-5a12 12 0 0 1 24 0v5 M6 19h5v11H6Z M25 19h5v11h-5Z M10 14a8 8 0 0 1 16 0',
      ['P012', 'P006'],
      ['按有小毛病估，别按全新收', '耳垫有磨痕，两边都有声', '耳垫没有磨损，两边有声'],
      ['接头松动，一边断续出声', '耳垫有磨损，声音正常', '耳垫整洁，左右声音正常']),
    item('lamp', '旧台灯', 'M13 5h10l5 10H8Z M18 15v5l-6 9 M12 29h14 M9 32h20 M24 17l3 3',
      ['P019', 'P006'],
      ['按有小毛病估，别按全新收', '灯罩有旧痕，照明正常', '灯罩没有旧痕，照明正常'],
      ['开关接触不稳，偶尔闪烁', '灯罩有旧痕，照明开关正常', '灯罩完好，持续照明稳定']),
    item('reader', '电子阅读器', 'M8 3h20v30H8Z M11 7h14v20H11Z M13 11h10m-10 4h10m-10 4h7 M16 30h4',
      ['P016', 'P025'],
      ['按有小毛病估，别按全新收', '外壳有划痕，登录翻页正常', '外壳没有划痕，登录翻页正常'],
      ['无法登录原账户，阅读范围受限', '外壳有划痕，登录翻页正常', '屏幕清晰，登录翻页均正常']),
    item('watch', '旧手表', 'M13 2h10l2 8v16l-2 8H13l-2-8V10Z M11 10h14v16H11Z M18 13v6l4 2 M25 15h3v5h-3',
      ['P015', 'P006'],
      ['按有小毛病估，别按全新收', '表面有划痕，续航正常', '表面没有划痕，续航正常'],
      ['电池衰减明显，需要频繁充电', '表面两处划痕，功能正常', '表面无明显划痕，续航正常']),
    item('router', '路由器', 'M5 21h26v10H5Z M9 21V9 M27 21V9 M8 26h2m4 0h2m4 0h2 M13 13a7 7 0 0 1 10 0 M16 16a3 3 0 0 1 4 0',
      ['P020', 'P028', 'P006'],
      ['按有小毛病估，别按全新收', '外壳有旧痕，连网正常', '外壳没有划痕，连接稳定'],
      ['连接不稳定，经常需要重启', '外壳有划痕，连接稳定', '接口正常，电源和配件齐全']),
    item('laptop', '笔记本电脑', 'M7 4h22v21H7Z M10 7h16v15H10Z M7 25l-5 6h32l-5-6 M14 28h8',
      ['P018', 'P039'],
      ['按有小毛病估，别按全新收', '屏幕外层有旧痕，相机声音正常', '屏幕外层没有裂纹，功能正常'],
      ['相机和声音无法正常工作', '屏幕外层一角裂纹，显示正常', '屏幕完好，相机声音均正常']),
    item('tablet', '小平板', 'M6 4h24v28H6Z M9 7h18v20H9Z M17 29h2 M12 12h12m-12 4h12m-12 4h8',
      ['P011', 'P020', 'P014'],
      ['按有小毛病估，别按全新收', '边角有小磕碰，使用正常', '屏幕触控正常，边角完好'],
      ['一角摔伤，触控会误触', '边角一处磕碰，触控正常', '边角完好，显示触控正常']),
    item('guitar', '旧吉他', 'M21 3l4 2-5 12c7 5 8 10 3 14-4 4-10 2-13-1-4-5-2-10 4-12l7-15Z M18 19a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M14 30L24 5 M20 7l6 2',
      ['P021', 'P022', 'P023', 'P024'],
      ['按有小毛病估，别按全新收', '琴身有使用痕迹，发声正常', '琴身没有磨痕，弹奏正常'],
      ['琴颈有偏移，多处打品', '琴身有磨痕，弹奏无明显杂音', '琴颈平整，琴身和发声正常'])
  ];

  // tell、signal 与权重供规则抽取／局末复盘；角色卡和消息只显示明确挑选的文字字段。
  const opponents = {
    lin: {
      name: '林谙', description: '快搬家了，想把旧东西慢慢清掉。',
      tell: { description: '东西成色差时，话反而更客气。', condition: 'poor', reliability: 0.7 },
      lines: {
        greeting: lines(['你好，看看有没有你用得上的。', '最近搬家，有些东西想转出去。', '你好，东西还在，可以聊。'], ['P017', 'P038'], [1500, 2300]),
        offer: [
          offer('不好意思，再看看细节。', true, [1700, 2400], ['P002', 'P006']),
          offer('放心，不急，你再看看。', true, [1800, 2600], ['P034', 'P036']),
          offer('东西的情况，我都写在这里了。', false, [1500, 2300], ['P005', 'P006']),
          offer('这是我这次想出的那件。', false, [1600, 2400], ['P017', 'P020'])
        ],
        unusedUrge: lines(['方便的话，今天能定下来吗？', '我这边快要打包了。', '你考虑好了，跟我说一声。'], ['P017', 'P037', 'P038'], [1700, 2400]),
        challenge: lines(['可以，我给你再拍近一点。', '你想看哪一处？我补给你。', '稍等，我把细节拍清楚。'], ['P002', 'P025', 'P035'], [1800, 2600]),
        caught: lines(['这处确实没说清，是我的问题。', '你看得对，这单先别成交了。', '是我描述得太好了，抱歉。'], ['P006', 'P031', 'P034'], [1800, 2600]),
        raise: lines(['能不能多给我一点保障？', '有问题的话，你能担保吗？', '我还是想先把这事讲明白。'], ['P008', 'P029', 'P035'], [1700, 2400]),
        stand: lines(['可以，咱们就按担保的来。', '没问题，我答应。', '你放心，这个条件我接受。'], ['P027', 'P032', 'P035'], [1600, 2400]),
        withdraw: lines(['不好意思，我还是先不卖了。', '这个条件我有些犹豫。', '这次先算了，耽误你了。'], ['P004', 'P030', 'P038'], [1700, 2500]),
        accept: lines(['好，那就这么定。', '谢谢，你能用上就好。', '行，咱们说好了。'], ['P020', 'P027'], [1500, 2200]),
        fold: lines(['谢谢你，我再考虑一下。', '不好意思，这次先不买了。', '暂时用不上，就不耽误你了。'], ['P024', 'P030'], [1600, 2300]),
        haggle: lines(['这个价，能不能再让一点？', '如果再便宜一档，我就考虑。', '你看价格还有商量吗？'], ['P002', 'P026', 'P027'], [1700, 2400]),
        concede: lines(['好，我再让一点。', '你确实需要的话，这个价可以。', '行，按你刚才提的来。'], ['P017', 'P027', 'P038'], [1700, 2400]),
        hold: lines(['抱歉，这次就不再让了。', '这个价我已经考虑过了。', '暂时还是按原来的价吧。'], ['P026', 'P029', 'P038'], [1700, 2400])
      }
    },
    cheng: {
      name: '程野', description: '旧物转得勤，谈价喜欢直来直去。',
      tell: { description: '说得比实际好时，回复更快，也更催。', condition: 'bluff', reliability: 0.7 },
      lines: {
        greeting: lines(['想要哪件？直接聊。', '东西还在，看好了说。', '你好，今天我正好有空。'], ['P020', 'P021', 'P037'], [700, 1300]),
        offer: [
          offer('今天就出，看好就定吧。', true, [500, 900], ['P017', 'P038']),
          offer('快点定，我这边还得打包。', true, [600, 1000], ['P017', 'P037']),
          offer('细节都列了，你先看看。', false, [1600, 2300], ['P005', 'P006']),
          offer('你有什么想问的，直接说。', false, [1500, 2200], ['P007', 'P029'])
        ],
        unusedUrge: lines(['你要就定，别一直搁着。', '今天能不能给个准话？', '我要收拾了，你想好了没？'], ['P017', 'P037', 'P038'], [500, 1100]),
        challenge: lines(['行，拍给你看。', '看哪儿？一次说清。', '近照我补一张，稍等。'], ['P002', 'P025', 'P029'], [900, 1600]),
        caught: lines(['行，这处是我没讲清。', '确实有问题，这单算了。', '描述过了，按说好的赔。'], ['P004', 'P006', 'P031'], [700, 1500]),
        raise: lines(['有问题双倍赔，你答应吗？', '给个担保，我再考虑。', '你敢担保，我就接着谈。'], ['P008', 'P029', 'P035'], [600, 1200]),
        stand: lines(['可以，就这么办。', '担保我接了，你决定。', '行，按新的条件来。'], ['P027', 'P035'], [700, 1300]),
        withdraw: lines(['这个条件我不接，算了。', '不卖了，这单到这儿。', '担保我不答应，先停。'], ['P004', 'P030', 'P038'], [700, 1300]),
        accept: lines(['成，就这个价。', '好，定了。', '没问题，成交。'], ['P020', 'P027'], [600, 1200]),
        fold: lines(['不收了，下次再说。', '这件不合适，我不要了。', '先算了，不谈这单了。'], ['P024', 'P030'], [700, 1300]),
        haggle: lines(['便宜一档，我再看看。', '这个价高了，能让吗？', '价格松一点，咱们接着谈。'], ['P002', 'P026', 'P030'], [600, 1200]),
        concede: lines(['行，给你让一档。', '这次按你的价。', '可以，别再往下了。'], ['P017', 'P027', 'P038'], [600, 1200]),
        hold: lines(['不让，就这个价。', '价已经说好了，不改。', '这个数不行，你再想想。'], ['P026', 'P029', 'P038'], [700, 1300])
      }
    },
    xu: {
      name: '许默', description: '收藏过一阵子，只留真正想留的。',
      tell: { description: '说得比实际好时，停顿更久、话更短。', condition: 'bluff', reliability: 0.7 },
      lines: {
        greeting: lines(['你好，东西还在。', '可以，慢慢看。', '你好，有想问的就说。'], ['P021', 'P024', 'P033'], [1400, 2200]),
        offer: [
          offer('就这样。', true, [2700, 3500], ['P005', 'P024']),
          offer('你定。', true, [2800, 3600], ['P026', 'P038']),
          offer('情况都写清了，你可以先看看。', false, [1300, 2000], ['P005', 'P006']),
          offer('你在意的地方，可以再问问。', false, [1400, 2100], ['P029', 'P033'])
        ],
        unusedUrge: lines(['考虑好了吗？', '还要留着吗？', '你定了，告诉我。'], ['P017', 'P037', 'P038'], [1700, 2500]),
        challenge: lines(['可以，看这里。', '我补张近照。', '等一下，我再拍。'], ['P002', 'P025', 'P035'], [1800, 2700]),
        caught: lines(['是我没说清。', '嗯，这次不成交了。', '这处确实有问题。'], ['P004', 'P006', 'P031'], [2200, 3200]),
        raise: lines(['能担保吗？', '我想多一层保障。', '担保后，再定。'], ['P008', 'P029', 'P035'], [1600, 2400]),
        stand: lines(['可以，我答应。', '按担保的来。', '嗯，你决定。'], ['P027', 'P035'], [1700, 2500]),
        withdraw: lines(['先不卖了。', '这次算了。', '这个条件，我不接。'], ['P004', 'P030', 'P038'], [2200, 3100]),
        accept: lines(['好，就这样。', '可以，定了。', '嗯，成交。'], ['P020', 'P027'], [1300, 2000]),
        fold: lines(['先不买了。', '这件不合适。', '嗯，再想想。'], ['P024', 'P030'], [1800, 2600]),
        haggle: lines(['能再低一档吗？', '这个价，可以商量吗？', '让一点，再谈。'], ['P002', 'P026', 'P030'], [1700, 2500]),
        concede: lines(['好，让一档。', '这个价可以。', '按你提的来。'], ['P017', 'P027', 'P038'], [1700, 2500]),
        hold: lines(['价格不改。', '暂时不让。', '还是原价。'], ['P026', 'P029', 'P038'], [1700, 2500])
      }
    }
  };

  // 主动话语与对动作的回应分角色，避免买家替卖家补图。
  const reactions = {
    seller: {
      fold: ["好，那下次。", "行，这件我先留着。", "没事，想好再聊。"],
      timeout: ["还没想好？这单先算了。", "先不等了，下次聊。", "没回复，我先收起来。"],
      raise: ["担保的事，我想一下。", "先把条件说清。", "我看看能不能接。"],
      haggle: ["你想便宜一点是吧？", "价格我再想想。", "我算一下。"],
      supplement: ["在意哪处可以问。", "细节可以再看。", "情况都写在上面了。"]
    },
    buyer: {
      challenge: ["补张近照行吗？", "我想看看细节。", "这处能拍清楚点吗？"],
      caught: ["这和你说的不一样。", "这处之前没说吧？", "实拍和描述对不上。"],
      stand: ["好，那我再看看。", "担保说好了。", "行，我接着考虑。"],
      withdraw: ["好，那就不买了。", "行，这单算了。", "不卖就先到这儿吧。"],
      concede: ["好，按这个价再看看。", "让价收到了，我想一下。", "这个价我再考虑。"],
      hold: ["那我再想想。", "原价是吧，知道了。", "行，我再看看。"],
      offer: ["东西我看到了。", "我先看看描述。", "让我看下细节。"],
      supplement: ["还有别的细节吗？", "这处怎么回事？", "我再问个细节。"],
      timeout: ["没想好，这次先不买。", "这单先算了。", "我再想想，下次聊。"]
    }
  };
  for (const person of Object.values(opponents)) {
    const flat = person.lines;
    delete flat.unusedUrge;
    const roleLines = role => {
      const result = {};
      for (const situation of Object.keys(flat)) {
        result[situation] = reactions[role][situation]
          ? lines(reactions[role][situation], ["P025", "P030"], [1000, 1800])
          : flat[situation];
      }
      for (const [situation, texts] of Object.entries(reactions[role])) {
        if (!result[situation]) result[situation] = lines(texts, ["P025", "P030"], [1000, 1800]);
      }
      return result;
    };
    person.lines = {
      seller: roleLines("seller"),
      buyer: roleLines("buyer")
    };
  }

  return freeze({
    schemaVersion: 1,
    provenance: { research: 'research/二手聊天语料.md',
      scope: '公开文字观察的游戏改写，非原聊天引文；真实成色与角色概率均为游戏设定。' },
    iconStyle: { viewBox: '0 0 36 36', strokeWidth: 1.2, fill: 'none', linecap: 'round', linejoin: 'round' },
    grades: { 1: { bottom: '次', claim: '有小毛病' }, 2: { bottom: '中', claim: '有使用痕迹' }, 3: { bottom: '好', claim: '完好' } },
    actionLabels: { offer: '挂出旧物', accept: '成交', challenge: '要实拍', raise: '要担保',
      stand: '答应担保', withdraw: '改口不卖', fold: '不买了', haggle: '砍价', concede: '让价', hold: '不让' },
    traits: {
      question: { name: '追问', description: '要实拍的额外费用减半。' },
      calm: { name: '镇定', description: '每单最多可以要两次担保。' },
      reserve: { name: '留后手', description: '不买了，只付四分之一个单位筹码。' }
    },
    items, opponents
  });
}));

;
(() => {
  "use strict";
  const canvas = document.getElementById("relationCanvas");
  if (!canvas) return;
  let ctx = canvas.getContext("2d");
  if (!ctx) {
    document.querySelectorAll("#introReplay, #replayWholeIntro").forEach((button) => { button.disabled = true; });
    return;
  }
  // 首页与开场共用画布和原始模型；资料页只按需绘制局部演示。
  const landingScene = canvas.closest("[data-relation-scene]");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  canvas.hidden = !landingScene;
  let width = 1, height = 1, clock = 3.2;
  let cinematicActive = false;
  const canvasParent = canvas.parentNode;
  const canvasNext = canvas.nextSibling;
  const warm = [184, 91, 68], cool = [64, 106, 116];
  const tiltSin = Math.sin(0.48), tiltCos = Math.cos(0.48);
  let projectedAngle = NaN, rotationSin = 0, rotationCos = 1;
  const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  const ease = (x) => {
    const v = Math.max(0, Math.min(1, x));
    return v * v * (3 - 2 * v);
  };

  function project(x, y, z, center, radius, angle) {
    // 一圈线框共享旋转矩阵，缓存三角函数，避免每个顶点重复计算。
    if (angle !== projectedAngle) {
      projectedAngle = angle; rotationSin = Math.sin(angle); rotationCos = Math.cos(angle);
    }
    const yy = y * tiltCos - z * tiltSin;
    const zz = y * tiltSin + z * tiltCos;
    const xx = x * rotationCos + zz * rotationSin;
    const depth = -x * rotationSin + zz * rotationCos;
    const perspective = 3.7 / (3.7 - depth);
    return { x: center.x + xx * radius * perspective,
      y: center.y + yy * radius * perspective, depth };
  }

  function orb(center, radius, color, direction, growth, squash = 1, miniature = false) {
    const spin = clock * 0.115 * direction + direction * 0.5;
    // 两个水平轴取平方根，竖轴取倒数，三轴乘积为1，保持空间体积。
    const breadth = Math.sqrt(Math.max(.7, squash));
    const rings = miniature ? 8 : 19, segments = miniature ? 24 : 64;
    const meridians = miniature ? 10 : 22, meridianSegments = miniature ? 18 : 42;
    const orbitSegments = miniature ? 32 : 100;
    ctx.lineWidth = 0.8;
    for (let r = 0; r < rings; r++) {
      const latitude = Math.PI * (r + 1) / (rings + 1);
      // 先长出中部轮廓，再向两极铺开，避免所有线条同时淡入。
      const order = Math.abs(r - (rings - 1) / 2) / ((rings - 1) / 2);
      const reveal = ease((growth - order * 0.60) * 3);
      if (!reveal) continue;
      ctx.beginPath();
      for (let s = 0; s <= Math.ceil(segments * reveal); s++) {
        const longitude = Math.min(s, segments * reveal) / segments * Math.PI * 2;
        const faceting = 1 + 0.085 * Math.cos(longitude * 6 + latitude * 4 + clock * 0.2 * direction);
        const p = project(Math.sin(latitude) * Math.cos(longitude) * faceting * breadth,
          Math.cos(latitude) / squash, Math.sin(latitude) * Math.sin(longitude) * faceting * breadth,
          center, radius, spin);
        if (!s) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
      }
      ctx.strokeStyle = rgba(color, 0.24 + Math.sin(latitude) * 0.32);
      ctx.stroke();
      if (growth < 1 && reveal < 1 && r % 3 === 0) {
        const longitude = reveal * Math.PI * 2;
        const faceting = 1 + 0.085 * Math.cos(longitude * 6 + latitude * 4 + clock * 0.2 * direction);
        const tip = project(Math.sin(latitude) * Math.cos(longitude) * faceting * breadth,
          Math.cos(latitude) / squash, Math.sin(latitude) * Math.sin(longitude) * faceting * breadth,
          center, radius, spin);
        ctx.beginPath(); ctx.arc(tip.x, tip.y, 1.5, 0, Math.PI * 2);
        ctx.fillStyle = rgba(color, 0.8); ctx.fill();
      }
    }
    for (let m = 0; m < meridians; m++) {
      const longitude = m / meridians * Math.PI * 2;
      const reveal = ease((growth - m / meridians * 0.5) * 3);
      if (!reveal) continue;
      ctx.beginPath();
      for (let s = 0; s <= Math.ceil(meridianSegments * reveal); s++) {
        const latitude = Math.min(s, meridianSegments * reveal) / meridianSegments * Math.PI;
        const twist = longitude + Math.sin(latitude * 3 + clock * 0.15) * 0.18;
        const p = project(Math.sin(latitude) * Math.cos(twist) * breadth,
          Math.cos(latitude) / squash, Math.sin(latitude) * Math.sin(twist) * breadth,
          center, radius * 1.025, spin);
        if (!s) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
      }
      ctx.strokeStyle = rgba(color, 0.30);
      ctx.stroke();
    }
    const glow = ctx.createRadialGradient(center.x, center.y, 0, center.x, center.y, radius * 1.6);
    glow.addColorStop(0, rgba(color, 0.08 * growth)); glow.addColorStop(1, rgba(color, 0));
    ctx.fillStyle = glow; ctx.fillRect(center.x - radius * 2, center.y - radius * 2, radius * 4, radius * 4);
    // 外轨道使用倾斜的空间圆弧，为两个核心保留独立的轮廓和运动方向。
    for (let k = 0; k < 3; k++) {
      const reveal = ease((growth - k * 0.1) * 1.4);
      if (!reveal) continue;
      ctx.beginPath();
      for (let s = 0; s <= Math.ceil(orbitSegments * reveal); s++) {
        const a = Math.min(s, orbitSegments * reveal) / orbitSegments * Math.PI * 2;
        const p = project(Math.cos(a) * (1.25 + k * 0.12), Math.sin(a) * 0.35,
          Math.sin(a) * (1.1 + k * 0.1), center, radius, spin + k * 0.7);
        if (!s) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
      }
      ctx.strokeStyle = rgba(color, k ? 0.12 : 0.38); ctx.stroke();
    }
  }

  const landingRadius = (w, h) => Math.min(w * .225, h * .31);
  function landingLayout() {
    if (landingScene) {
      const rect = landingScene.getBoundingClientRect();
      return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2,
        radius: landingRadius(rect.width, rect.height) };
    }
    return { x: innerWidth / 2, y: innerHeight / 2, radius: Math.min(innerWidth * .255, innerHeight * .225) };
  }
  function draw(scene) {
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = `rgba(238,231,220,${scene.cover})`;
    ctx.fillRect(0, 0, width, height);
    const warmLine = warm, coolLine = cool;
    const { x: baseX, y: baseY, radius, growthA, growthB, distance, distanceB } = scene;
    const a = { x: baseX - radius * .60 * distance, y: baseY - radius * .50 * distance };
    const b = { x: baseX + radius * .56 * distanceB, y: baseY + radius * .59 * distanceB };
    const breathe = 1 + Math.sin(clock * 0.65) * 0.025;
    ctx.save();
    ctx.globalCompositeOperation = "multiply";
    orb(a, radius * breathe, warmLine, 1, growthA, scene.squashA);
    orb(b, radius * .86 / breathe, coolLine, -1, growthB, scene.squashB);
    const connectionColor = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
    connectionColor.addColorStop(0, rgba(warmLine, 0.11));
    connectionColor.addColorStop(0.5, "rgba(133,113,105,0.16)");
    connectionColor.addColorStop(1, rgba(coolLine, 0.15));
    // 连线从两端共同生长；相位差让“连接”保留微小的不一致。
    for (let i = 0; i < 28; i++) {
      const phase = i / 28 * Math.PI * 2;
      const tension = Math.sin(clock * 0.45 + phase) * radius * 0.14;
      const start = { x: a.x + Math.cos(phase) * radius * 0.45,
        y: a.y + Math.sin(phase) * radius * 0.6 };
      const end = { x: b.x + Math.cos(phase + 0.22) * radius * 0.45,
        y: b.y + Math.sin(phase + 0.22) * radius * 0.55 };
      const c1 = { x: start.x + radius * 0.65, y: start.y + tension };
      const c2 = { x: end.x - radius * 0.65, y: end.y - tension };
      const delay = i / 28 * 0.14;
      const pathGrowth = ease((scene.connection - delay) / (1 - delay));
      if (!pathGrowth) continue;
      // 未交汇时分别从两端生长，交汇后恢复整条曲线，首页沿用相同路径。
      const spans = pathGrowth === 1 ? [[0, 1]] : [[0, pathGrowth / 2], [1 - pathGrowth / 2, 1]];
      ctx.beginPath();
      for (const [from, to] of spans) {
        const steps = Math.max(1, Math.ceil((to - from) * 50));
        for (let s = 0; s <= steps; s++) {
          const p = bezier(start, c1, c2, end, from + (to - from) * s / steps);
          if (!s) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
        }
      }
      ctx.strokeStyle = connectionColor; ctx.lineWidth = 0.7; ctx.stroke();
      const travel = (clock * (i % 2 ? 0.075 : -0.06) + i / 28 + 1000) % 1;
      if (pathGrowth === 1 || travel < pathGrowth / 2 || travel > 1 - pathGrowth / 2) {
        const p = bezier(start, c1, c2, end, travel);
        ctx.beginPath(); ctx.arc(p.x, p.y, i % 5 ? 1.15 : 2, 0, Math.PI * 2);
        ctx.fillStyle = rgba(i % 2 ? coolLine : warmLine, 0.75); ctx.fill();
      }
    }
    // 少量轨道碎片属于次要动作，避免持续噪点争夺标题和入口的注意力。
    for (let i = 0; i < 36; i++) {
      const angle = i * 2.39996 + clock * 0.045 * (i % 2 ? 1 : -1);
      const orbit = radius * (1.45 + i % 5 * 0.17);
      const x = baseX + Math.cos(angle) * orbit;
      const y = baseY + Math.sin(angle) * orbit * 0.72;
      ctx.save(); ctx.translate(x, y); ctx.rotate(angle + clock * 0.06);
      ctx.strokeStyle = rgba(i % 2 ? warmLine : coolLine, 0.17 * Math.min(growthA, growthB));
      ctx.strokeRect(-2, -2, 4 + i % 3 * 2, 4 + i % 3 * 2); ctx.restore();
    }
    ctx.restore();
  }
  function bezier(a, b, c, d, t) {
    const u = 1 - t;
    return { x: u ** 3 * a.x + 3 * u * u * t * b.x + 3 * u * t * t * c.x + t ** 3 * d.x,
      y: u ** 3 * a.y + 3 * u * u * t * b.y + 3 * u * t * t * c.y + t ** 3 * d.y };
  }
  function sizeOverlay() {
    width = innerWidth;
    height = innerHeight;
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    const pixelWidth = Math.round(width * dpr), pixelHeight = Math.round(height * dpr);
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  let idleFrame = 0, idleLast = 0, onScreen = true, hovering = false, prepareUntil = 0;
  let distanceA = 1, distanceB = 1, velocityA = 0, velocityB = 0, squeeze = 0, squeezeVelocity = 0;
  const paused = () => reducedMotion.matches || document.documentElement.classList.contains("visual-paused");
  function sizeLanding() {
    if (!landingScene || cinematicActive) return;
    const rect = landingScene.getBoundingClientRect();
    width = rect.width; height = rect.height;
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    const pixelWidth = Math.max(1, Math.round(width * dpr)), pixelHeight = Math.max(1, Math.round(height * dpr));
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth; canvas.height = pixelHeight;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function drawLanding() {
    if (!landingScene || cinematicActive || !width || !height) return;
    draw({ x: width / 2, y: height / 2, radius: landingRadius(width, height),
      distance: distanceA, distanceB, growthA: 1, growthB: 1, connection: 1,
      squashA: 1 + squeeze, squashB: 1 + squeeze * .8, cover: 0 });
  }
  function idleTick(now) {
    idleFrame = 0;
    if (!landingScene || cinematicActive || document.hidden || !onScreen || paused()) { idleLast = 0; return; }
    const dt = idleLast ? Math.min((now - idleLast) / 1000, .032) : 0;
    idleLast = now; clock += dt;
    const target = hovering ? now < prepareUntil ? 1.04 : .85 : 1;
    // 保留当前速度，移入、移出与连续点击都从当前姿势继续收束。
    velocityA += ((target - distanceA) * 38 - velocityA * 10) * dt;
    distanceA += velocityA * dt;
    velocityB += ((distanceA - distanceB) * 32 - velocityB * 9) * dt;
    distanceB += velocityB * dt;
    squeezeVelocity += (-squeeze * 75 - squeezeVelocity * 10) * dt;
    squeeze += squeezeVelocity * dt;
    drawLanding();
    idleFrame = requestAnimationFrame(idleTick);
  }
  function syncLanding() {
    cancelAnimationFrame(idleFrame); idleFrame = 0; idleLast = 0;
    if (!landingScene || cinematicActive) return;
    canvas.hidden = false;
    sizeLanding(); drawLanding();
    if (!document.hidden && onScreen && !paused()) idleFrame = requestAnimationFrame(idleTick);
  }
  if (landingScene) {
    landingScene.addEventListener("pointerenter", event => {
      if (event.pointerType !== "mouse" || paused()) return;
      hovering = true; prepareUntil = performance.now() + 80;
    });
    landingScene.addEventListener("pointerleave", () => { hovering = false; prepareUntil = 0; });
    landingScene.addEventListener("pointerdown", () => {
      if (!paused()) squeezeVelocity = Math.min(squeezeVelocity + .8, 1.4);
    });
    new ResizeObserver(syncLanding).observe(landingScene);
    new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; syncLanding(); }).observe(landingScene);
    new MutationObserver(syncLanding).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    reducedMotion.addEventListener("change", syncLanding);
    document.addEventListener("visibilitychange", syncLanding);
    addEventListener("pageshow", syncLanding);
    addEventListener("pagehide", () => { cancelAnimationFrame(idleFrame); idleFrame = 0; });
  }
  window.uiRelationVisual = {
    canvas, ctx, landingLayout,
    sphere(targetCanvas, kind, time = 3.2) {
      const sphereContext = targetCanvas.getContext("2d");
      if (!sphereContext) return;
      const rect = targetCanvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const previous = { ctx, clock };
      try {
        const dpr = Math.min(devicePixelRatio || 1, 1.5);
        const pixelWidth = Math.round(rect.width * dpr), pixelHeight = Math.round(rect.height * dpr);
        if (targetCanvas.width !== pixelWidth || targetCanvas.height !== pixelHeight) {
          targetCanvas.width = pixelWidth; targetCanvas.height = pixelHeight;
        }
        ctx = sphereContext; clock = time;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, rect.width, rect.height);
        // 数据图只取原始双球各自的线框，刻度数值由独立SVG编码。
        orb({ x: rect.width / 2, y: rect.height / 2 }, Math.min(rect.width, rect.height) * .29,
          kind === "cool" ? cool : warm, kind === "cool" ? -1 : 1, 1, 1);
      } finally {
        ctx = previous.ctx; clock = previous.clock;
      }
    },
    guide(targetCanvas, progress, elapsed = 0) {
      const guideContext = targetCanvas.getContext("2d");
      if (!guideContext) return;
      const previous = { ctx, clock };
      try {
        const size = 84, dpr = Math.min(devicePixelRatio || 1, 1.5);
        if (targetCanvas.width !== Math.round(size * dpr)) {
          targetCanvas.width = Math.round(size * dpr);
          targetCanvas.height = Math.round(size * dpr);
        }
        ctx = guideContext; clock = 3.2 + progress * 8 + elapsed;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, size, size);
        // 共用首页线框模型；公转独立于滚动，路径位置仍由滚动决定。
        const angle = .78 + elapsed * .55;
        const ox = Math.cos(angle) * 13, oy = Math.sin(angle) * 10;
        ctx.beginPath(); ctx.ellipse(42, 42, 25, 17, .35, 0, Math.PI * 2);
        ctx.strokeStyle = rgba(warm, .13); ctx.lineWidth = .6; ctx.stroke();
        orb({ x: 42 - ox, y: 42 - oy }, 18, warm, 1, 1, 1, true);
        orb({ x: 42 + ox, y: 42 + oy }, 15.5, cool, -1, 1, 1, true);
      } finally {
        ctx = previous.ctx; clock = previous.clock;
      }
    },
    preview(targetCanvas, pose, time) {
      if (cinematicActive) return;
      const previewContext = targetCanvas.getContext("2d");
      if (!previewContext) return;
      const rect = targetCanvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const previous = { ctx, width, height, clock };
      try {
        const dpr = Math.min(devicePixelRatio || 1, 1.5);
        const pixelWidth = Math.round(rect.width * dpr), pixelHeight = Math.round(rect.height * dpr);
        if (targetCanvas.width !== pixelWidth || targetCanvas.height !== pixelHeight) {
          targetCanvas.width = pixelWidth; targetCanvas.height = pixelHeight;
        }
        ctx = previewContext; width = rect.width; height = rect.height; clock = time;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        // 局部演示共享球体、投影与线框生长，不再引入另一套几何造型。
        const centerX = width * (0.5 + (pose.x || 0));
        const centerY = height * (0.5 + (pose.y || 0));
        // 包络包含最大蓄力间距、透视轨道、碎片与1.35倍姿势；先统一适配再播放，避免逐帧缩放抽动。
        const padding = 10;
        const baseRadius = Math.max(1, Math.min((width * .38 - padding) / 2.85, (height * .41 - padding) / 1.92));
        draw({ x: centerX, y: centerY,
          radius: baseRadius * (pose.scale || 1),
          distance: pose.distance ?? 1, distanceB: pose.distanceB ?? 1,
          growthA: pose.growthA ?? 1, growthB: pose.growthB ?? 1,
          squashA: pose.squashA ?? 1, squashB: pose.squashB ?? 1,
          connection: pose.connection ?? 1, cover: 0 });
      } finally {
        ctx = previous.ctx; width = previous.width; height = previous.height; clock = previous.clock;
      }
    },
    begin(container) {
      cancelAnimationFrame(idleFrame); idleFrame = 0; idleLast = 0;
      cinematicActive = true;
      clock = 3.2;
      container.prepend(canvas);
      canvas.hidden = false;
      sizeOverlay();
    },
    render(scene, dt) {
      if (!cinematicActive) return;
      sizeOverlay();
      clock += Math.max(0, dt);
      draw(scene);
    },
    end() {
      cinematicActive = false;
      canvas.hidden = !landingScene;
      canvasParent.insertBefore(canvas, canvasNext);
      distanceA = distanceB = 1; velocityA = velocityB = squeeze = squeezeVelocity = 0;
      hovering = false; prepareUntil = 0;
      syncLanding();
    }
  };
  syncLanding();
})();

;
(() => {
  "use strict";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const toggle = document.getElementById("motionToggle");
  let paused = false;
  function syncMotion() {
    const stopped = paused || reduced.matches;
    document.documentElement.classList.toggle("visual-paused", stopped);
    if (!toggle) return;
    toggle.disabled = reduced.matches;
    toggle.setAttribute("aria-pressed", String(stopped));
    toggle.textContent = reduced.matches ? "已减少动态" : paused ? "播放动画" : "暂停动画";
  }
  toggle?.addEventListener("click", () => { paused = !paused; syncMotion(); });
  reduced.addEventListener("change", syncMotion);
  syncMotion();
  // 保留旧分享链接；路径仍相对当前站点，兼容 GitHub Pages 子目录。
  if (document.body.dataset.page === "home") {
    if (location.hash === "#play") location.replace("game.html");
    const previousSections = { "how-to-play": "rules", concept: "concept", research: "research",
      system: "system", motion: "motion", flow: "rules", process: "process", deliverables: "deliverables" };
    const target = previousSections[location.hash.slice(1)];
    if (target) location.replace(`about.html#${target}`);
  }
})();

;
(() => {
  "use strict";
  const overlay = document.getElementById("introOverlay");
  const visual = window.uiRelationVisual;
  const canvas = visual?.canvas;
  const skip = document.getElementById("introOverlaySkip");
  const replayButtons = [...document.querySelectorAll("#introReplay, #replayWholeIntro")];
  const background = new Set();
  if (!overlay || !canvas || !skip || !replayButtons.length) return;
  const ctx = visual.ctx;
  if (!ctx) return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const duration = 6;
  const warm = "#b85b44", cool = "#406a74", ink = "#2d2925";
  let w = 1, h = 1, active = false, raf = 0, startedAt = 0, hiddenAt = 0;
  let elapsed = 0, previousElapsed = 0, opener;
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const smooth = (v) => { const x = clamp(v); return x * x * (3 - 2 * x); };
  const cubicOut = (v) => 1 - (1 - clamp(v)) ** 3;
  // 使用固定种子，重播保持相同构图，不在逐帧绘制中随机闪烁。
  const waveParticles = Array.from({ length: 176 }, (_, i) => ({
    angle: i * 2.399963,
    lag: i % 4 === 3 ? 0.16 + (i % 7) * 0.018 : (i % 5) * 0.012,
    speed: 1 + Math.sin(i * 2.17) * 0.045,
    size: 0.85 + ((i * 7) % 9) / 8 * 0.8,
    warm: i % 2 === 0
  }));

  function wavePoint(particle, age, unit) {
    const radius = unit * (0.018 + cubicOut(age / 1.18) * 0.78) * particle.speed;
    const angle = particle.angle + Math.sin(age * 1.45) * 0.16;
    const px = Math.cos(angle) * radius, py = Math.sin(angle) * radius * 0.58;
    return { x: px * 0.9553 + py * 0.2955, y: py * 0.9553 - px * 0.2955 };
  }


  function resize() {
    w = innerWidth; h = innerHeight;
    if (active) draw(elapsed);
  }

  function draw(t) {
    const mobile = w < 700, unit = Math.min(w, h);
    const growthA = 0.14 + 0.86 * smooth(t / 1.05);
    const growthB = 0.06 + 0.94 * smooth((t - 0.12) / 1.08);
    const connection = smooth((t - 0.55) / 1.45);
    const prepare = smooth((t - 1.2) / 0.28);
    const rush = smooth((t - 1.48) / 0.52);
    const recoilAge = Math.max(0, t - 2);
    const rebound = (lag) => {
      const age = t - 2 - lag;
      return age > 0 ? Math.sin(age * 9) * Math.exp(-age * 2.9) : 0;
    };
    const recoilA = rebound(0), recoilB = rebound(0.09);
    const settle = smooth((t - 3.2) / 2.3);
    const landing = visual.landingLayout();
    const radius = unit * 0.48 * (1 - settle) + landing.radius * settle;
    const arc = Math.sin(settle * Math.PI);
    const x = w * 0.5 * (1 - settle) + landing.x * settle + arc * unit * 0.025;
    const y = h * 0.5 * (1 - settle) + landing.y * settle - arc * unit * 0.07;
    const opening = smooth((t - 4.4) / 1.1);
    const separation = (1.45 + prepare * 0.20) * (1 - rush) + 0.48 * rush;
    const distance = (separation + recoilA * 0.20) * (1 - settle) + settle;
    const distanceB = (separation + recoilB * 0.17) * (1 - settle) + settle;
    const squashA = 1 - Math.sin(rush * Math.PI) * 0.10 + recoilA * 0.09 * (1 - settle);
    const squashB = 1 - Math.sin(rush * Math.PI) * 0.08 + recoilB * 0.08 * (1 - settle);
    // 生长只改变同一模型的可见线段；结尾参数全部归一，沿用首页的旋转时钟。
    visual.render({ x, y, radius, distance, distanceB, squashA, squashB,
      growthA, growthB, connection, cover: 1 - opening }, t - previousElapsed);
    previousElapsed = t;

    ctx.save();
    if (t > 2 && t < 3.9) {
      // 两球连接的交汇处发出粒子前沿，延迟的碎粒跟随同一弧线，没有实体圆环。
      const originX = x + radius * (-0.60 * distance + 0.56 * distanceB) / 2;
      const originY = y + radius * (-0.50 * distance + 0.59 * distanceB) / 2;
      const count = mobile ? 112 : waveParticles.length;
      for (let i = 0; i < count; i++) {
        const particle = waveParticles[i];
        const age = recoilAge - particle.lag;
        if (age <= 0 || age >= 1.6) continue;
        const opacity = smooth(age / 0.075) * (1 - smooth((age - 0.46) / 1.14));
        const point = wavePoint(particle, age, unit);
        const tail = wavePoint(particle, Math.max(0, age - 0.035), unit);
        const color = particle.warm ? warm : cool;
        ctx.globalAlpha = opacity * 0.45;
        ctx.strokeStyle = color; ctx.lineWidth = particle.size * 0.65;
        ctx.beginPath(); ctx.moveTo(originX + tail.x, originY + tail.y);
        ctx.lineTo(originX + point.x, originY + point.y); ctx.stroke();
        ctx.globalAlpha = opacity * 0.92; ctx.fillStyle = color;
        ctx.beginPath(); ctx.arc(originX + point.x, originY + point.y,
          particle.size * (1.1 + 0.3 * Math.exp(-age * 3)), 0, Math.PI * 2); ctx.fill();
      }
    }
    const typeSize = unit * (mobile ? 0.32 : 0.31);
    ctx.font = `400 ${typeSize}px Impact, "Arial Narrow", sans-serif`;
    ctx.textBaseline = "middle"; ctx.textAlign = "center";
    const typeOpacity = 1 - smooth((t - 1.55) / 0.85);
    ctx.globalAlpha = typeOpacity;
    const letterGap = unit * (0.37 * (1 - rush) + 0.22 * rush);
    ctx.fillStyle = ink;
    ctx.fillText("YOU", w * 0.5 - letterGap * (mobile ? 0.6 : 0.95), h * 0.5 - (mobile ? unit * 0.2 : 0));
    ctx.fillStyle = warm;
    ctx.fillText("I", w * 0.5 + letterGap * (mobile ? 0.75 : 1.05), h * 0.5 + (mobile ? unit * 0.25 : 0));
    ctx.globalAlpha = typeOpacity * rush;
    ctx.font = `italic ${typeSize * 0.62}px Georgia, serif`; ctx.fillStyle = cool;
    ctx.fillText("&", w * 0.5 + unit * 0.055, h * 0.5);
    ctx.restore();
    overlay.dataset.phase = t < 1.2 ? "生长" : t < 1.48 ? "蓄力" : t < 2 ? "牵引" : t < 3.2 ? "粒子扩散" : "收束";
  }

  const soundMarks = [
    { at: .12, name: "pose" },
    { at: 1.2, name: "motion-prepare" },
    { at: 1.48, name: "motion-pull", accentMs: 260, durationMs: 520 },
    { at: 2, name: "motion-land" },
    { at: 4.15, name: "motion-settle", accentMs: 180, durationMs: 420 },
    { at: 5.5, name: "ack", gain: .65 }
  ];
  let soundAt = 0;
  function tick(now) {
    raf = 0;
    if (!active || document.hidden) return;
    // 时间轴使用真实经过时间，掉帧只跳过中间帧，不把6秒动画拖成长等待。
    elapsed = (now - startedAt) / 1000;
    for (const cue of soundMarks) if (cue.at > soundAt && cue.at <= elapsed && elapsed - cue.at < .15) {
      window.uiSiteAudio?.play(cue.name, { ...cue, scope: "intro", accentMs: Math.max(0, (cue.accentMs || 0) - (elapsed - cue.at) * 1000) });
    }
    soundAt = elapsed;
    if (elapsed >= duration) { draw(duration); finish(); return; }
    draw(elapsed);
    raf = requestAnimationFrame(tick);
  }
  function finish() {
    window.uiSiteAudio?.cancel("intro");
    active = false; cancelAnimationFrame(raf); raf = 0;
    try { visual.end(); }
    finally {
      overlay.hidden = true;
      background.forEach((element) => { element.inert = false; });
      background.clear();
      document.documentElement.classList.remove("intro-running");
    }
    opener?.focus({ preventScroll: true });
  }
  function play(event) {
    if (active || reduced.matches || document.documentElement.classList.contains("visual-paused")) return;
    // 结束后回到发起重播的章节，保留阅读位置和分享锚点。
    opener = event.currentTarget;
    window.uiSiteAudio?.cancel("intro"); soundAt = 0;
    active = true; elapsed = 0; previousElapsed = 0; hiddenAt = 0;
    overlay.hidden = false;
    // 全屏播放期间，页脚、跨栏快捷键与固定控件也应退出键盘顺序。
    for (const sibling of overlay.parentElement.children) {
      if (sibling === overlay || sibling.inert || sibling.matches("script, style, link")) continue;
      sibling.inert = true;
      background.add(sibling);
    }
    document.documentElement.classList.add("intro-running");
    visual.begin(overlay);
    resize(); startedAt = performance.now(); draw(0);
    skip.focus({ preventScroll: true });
    cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
  }
  skip.addEventListener("click", () => { finish(); window.uiSiteAudio?.play("pause"); });
  document.getElementById("introPlay")?.addEventListener("click", () => {
    finish();
    location.href = "game.html";
  });
  replayButtons.forEach((button) => button.addEventListener("click", play));
  document.addEventListener("keydown", (event) => {
    if (active && event.key === "Escape") { event.preventDefault(); finish(); }
  });
  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", () => {
    if (!active) return;
    if (document.hidden) { hiddenAt = performance.now(); cancelAnimationFrame(raf); raf = 0; window.uiSiteAudio?.cancel("intro"); }
    else {
      if (hiddenAt) startedAt += performance.now() - hiddenAt;
      hiddenAt = 0; raf = requestAnimationFrame(tick);
    }
  });
  function syncMotionPreference() {
    const stopped = reduced.matches || document.documentElement.classList.contains("visual-paused");
    if (stopped && active) finish();
    replayButtons.forEach((button) => { button.disabled = stopped; });
  }
  new MutationObserver(syncMotionPreference).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  reduced.addEventListener("change", syncMotionPreference);
  syncMotionPreference();
})();

;
(() => {
  "use strict";
  const dialog = document.getElementById("storyDetail");
  if (!dialog) return;
  const body = document.getElementById("detailBody");
  const title = document.getElementById("detailTitle");
  const header = dialog.querySelector(".detail-header");
  const nav = document.createElement("nav");
  nav.className = "detail-breadcrumb"; nav.setAttribute("aria-label", "详情阅读路径");
  header.before(nav);
  title.tabIndex = -1;
  let history = [], trigger = null, savedY = 0;
  const emitDetailSound = (name, detail = {}) => {
    if (!document.hidden) document.dispatchEvent(new CustomEvent("ui-sound", { detail: { name, scope: "detail", ...detail } }));
  };
  const cancelDetailSound = () => document.dispatchEvent(new CustomEvent("ui-sound-cancel", { detail: { scope: "detail" } }));
  const el = (tag, text, cls) => {
    const node = document.createElement(tag);
    if (text != null) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  };
  const button = (label, action, cls) => {
    const node = el("button", label, cls); node.type = "button"; node.addEventListener("click", action); return node;
  };
  function visit(id) {
    if (!window.uiStoryDetails?.[id]) return;
    cancelDetailSound();
    if (history.length) history[history.length - 1].scroll = dialog.scrollTop;
    history.push({ id, scroll: 0 }); render(true);
    emitDetailSound("open");
  }
  function back(index) {
    if (index < 0 || index >= history.length - 1) return;
    cancelDetailSound();
    history.length = index + 1; render(true, true);
    emitDetailSound("back");
  }
  function exercise(type) {
    const box = el("section", null, "detail-exercise");
    if (type === "comparison") {
      box.append(el("p", "同一句请求 · 只比较视觉", "detail-eyebrow"));
      const quote = el("p", "这台相机还在，可以再补一张近照。", "detail-quote");
      const controls = el("div", null, "detail-local-controls");
      ["暖色轮廓", "冷色轮廓"].forEach((label, index) => {
        const control = button(label, () => {
          if (control.getAttribute("aria-pressed") === "true") return;
          cancelDetailSound();
          box.dataset.tone = index ? "cool" : "warm";
          controls.querySelectorAll("button").forEach((item) => item.setAttribute("aria-pressed", String(item === control)));
          emitDetailSound("palette", { variant: index });
        });
        control.setAttribute("aria-pressed", String(index === 0)); controls.append(control);
      });
      box.dataset.tone = "warm"; box.append(quote, controls, el("p", "切换没有改变文字、请求金额或选择规则。", "detail-caption"));
    }
    if (type === "poses") {
      box.append(el("p", "静止关键姿势 · 点击查看", "detail-eyebrow"));
      const stage = el("div", null, "detail-pose-stage");
      stage.setAttribute("aria-hidden", "true"); stage.append(el("i", null, "detail-pose-a"), el("span", null, "detail-pose-line"), el("i", null, "detail-pose-b"));
      const caption = el("p", "进入：小幅拉开，交代下一步靠近的方向。", "detail-caption");
      caption.setAttribute("aria-live", "polite");
      const controls = el("div", null, "detail-local-controls");
      ["进入", "保持", "退出"].forEach((label, index) => {
        const control = button(label, () => {
          if (control.getAttribute("aria-pressed") === "true") return;
          cancelDetailSound();
          stage.dataset.pose = String(index);
          caption.textContent = ["进入：小幅拉开，交代下一步靠近的方向。", "保持：主体靠近，文字与命中范围保持稳定。", "退出：回到可辨认的轮廓，不留过期悬停。"][index];
          controls.querySelectorAll("button").forEach((item) => item.setAttribute("aria-pressed", String(item === control)));
          emitDetailSound("pose", { variant: index });
        });
        control.setAttribute("aria-pressed", String(index === 0)); controls.append(control);
      });
      stage.dataset.pose = "0"; box.append(stage, controls, caption);
    }
    return box;
  }
  function linkList(entries, label) {
    const group = el("section", null, "detail-links"); group.append(el("h3", label));
    entries.forEach((entry) => {
      const id = typeof entry === "string" ? entry : entry.id;
      const target = window.uiStoryDetails[id]; if (!target) return;
      const item = button(typeof entry === "string" ? target.title : entry.label, () => visit(id), "detail-path-link");
      if (entry.note) item.append(el("small", entry.note));
      item.append(el("span", "↗", "detail-path-arrow")); group.append(item);
    });
    return group;
  }
  function render(focus, restore = false) {
    const current = history[history.length - 1];
    const content = window.uiStoryDetails[current.id];
    title.textContent = content.title;
    document.getElementById("detailKicker").textContent = content.kicker;
    nav.replaceChildren();
    history.forEach((item, index) => {
      const crumb = index === history.length - 1 ? el("span", window.uiStoryDetails[item.id].title) : button(window.uiStoryDetails[item.id].title, () => back(index));
      if (index === history.length - 1) crumb.setAttribute("aria-current", "page");
      nav.append(crumb);
    });
    body.replaceChildren();
    (content.sections || []).forEach((item) => {
      const section = el("section", null, "detail-section"); section.append(el("h3", item.title), el("p", item.text));
      if (item.items?.length) { const list = el("ul"); item.items.forEach((text) => list.append(el("li", text))); section.append(list); }
      body.append(section);
    });
    if (content.facts?.length) {
      const facts = el("dl", null, "detail-facts");
      content.facts.forEach((fact) => { const row = el("div"); row.append(el("dt", fact.label), el("dd", fact.value)); facts.append(row); }); body.append(facts);
    }
    if (content.interactive) body.append(exercise(content.interactive));
    if (content.children?.length) body.append(linkList(content.children, "继续展开"));
    if (content.related?.length) body.append(linkList(content.related, "沿着这条线看"));
    const footer = el("footer", null, "detail-explorer-footer");
    if (history.length > 1) footer.append(button("← 返回上层", () => back(history.length - 2)));
    footer.append(button("关闭详情", () => dialog.close())); body.append(footer);
    if (focus) title.focus({ preventScroll: true });
    dialog.scrollTop = restore ? current.scroll : 0;
  }
  function open(id, source) {
    if (!window.uiStoryDetails?.[id]) return;
    if (dialog.open) { visit(id); return; }
    cancelDetailSound();
    trigger = source || document.activeElement; savedY = window.scrollY;
    history = [{ id, scroll: 0 }]; render(false);
    window.uiStoryScene?.setDetailOpen(true);
    document.documentElement.classList.add("story-detail-open");
    dialog.showModal(); title.focus({ preventScroll: true }); dialog.scrollTop = 0;
    emitDetailSound("open");
  }
  document.addEventListener("click", (event) => {
    const source = event.target.closest?.("[data-detail]");
    if (source && window.uiStoryDetails?.[source.dataset.detail]) { event.preventDefault(); open(source.dataset.detail, source); }
  });
  dialog.querySelector("[data-close-detail]").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  dialog.addEventListener("close", () => {
    cancelDetailSound();
    if (history.length) emitDetailSound("close");
    document.documentElement.classList.remove("story-detail-open");
    window.scrollTo({ top: savedY, behavior: "instant" });
    window.uiStoryScene?.setDetailOpen(false);
    if (trigger?.isConnected) trigger.focus({ preventScroll: true });
    history = [];
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden) cancelDetailSound(); });
  window.uiDetailExplorer = { open };
})();

;
(() => {
  "use strict";

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const motionPaused = () => reducedMotion.matches || document.documentElement.classList.contains("visual-paused");

  function bindNarrative() {
    const concept = document.querySelector("#concept .story-content");
    if (!concept) return;
    const temperatureButtons = concept.querySelectorAll("[data-scene-temperature]");
    const choiceButtons = concept.querySelectorAll("[data-scene-choice]");
    const outcome = concept.querySelector(".narrative-outcome");
    const detailLink = concept.querySelector("[data-show-camera-detail]");
    const responses = {
      accept: "你选择了成交。相信这句描述，也承担成色未知的风险。",
      check: "你选择了要实拍。让对方展示这件旧物的真实成色。",
      refuse: "你选择了不买了。付出占用时间的代价，这单到此为止。"
    };
    if (detailLink) detailLink.hidden = true;
    temperatureButtons.forEach(button => button.addEventListener("click", () => {
      if (button.getAttribute("aria-pressed") === "true") return;
      concept.dataset.temperature = button.dataset.sceneTemperature;
      const warm = concept.dataset.temperature === "warm";
      concept.style.setProperty("--phone-warmth", warm ? "100%" : "0%");
      concept.style.setProperty("--phone-roundness", warm ? "1" : "0");
      temperatureButtons.forEach(item => item.setAttribute("aria-pressed", String(item === button)));
      window.uiSiteAudio?.play("palette", { scope: "narrative-palette", variant: warm ? 1 : 0 });
    }));
    choiceButtons.forEach(button => {
      button.setAttribute("aria-pressed", "false");
      button.addEventListener("click", () => {
        const choice = button.dataset.sceneChoice;
        if (concept.dataset.response === choice) return;
        concept.dataset.response = choice;
        choiceButtons.forEach(item => item.setAttribute("aria-pressed", String(item === button)));
        if (outcome) outcome.textContent = responses[choice];
        if (detailLink) detailLink.hidden = choice !== "check";
        window.uiSiteAudio?.play("confirm", { scope: "narrative-choice" });
      });
    });
  }

  function bindCamera() {
    const study = document.querySelector('.object-study');
    const button = study?.querySelector('[data-object-reveal]');
    const truth = document.getElementById('objectTruth');
    const listing = document.getElementById('cameraListing');
    const detail = document.getElementById('cameraDetail');
    const caption = document.getElementById('cameraCaption');
    if (!study || !button || !truth || !listing || !detail || !caption) return;

    // 与游戏内容库采用同一件旧物的描述与真相，演示不改动对局状态。
    const camera = window.uiMatchContent?.items?.find((item) => item.id === 'camera');
    const actual = camera?.truths?.[2] || '边角掉漆，快门测光正常';
    function showCamera(revealed) {
      study.dataset.revealed = String(revealed);
      listing.hidden = revealed;
      detail.hidden = !revealed;
      caption.textContent = revealed ? '核对近照 · 边角' : '卖家展示 · 整机';
      truth.textContent = revealed ? actual : '尚未核对 · · ·';
      button.replaceChildren(document.createTextNode(revealed ? '回看整机 ' : '核对边角 '));
      const arrow = document.createElement('span');
      arrow.setAttribute('aria-hidden', 'true');
      arrow.textContent = revealed ? '↙' : '↗';
      button.append(arrow);
    }
    button.addEventListener('click', () => showCamera(study.dataset.revealed !== 'true'));
    document.querySelector('[data-show-camera-detail]')?.addEventListener('click', () => showCamera(true));
  }

  function bindSample() {
    const item = window.uiMatchContent?.items.find(value => value.id === "keyboard");
    const button = document.getElementById("sampleTurn");
    const claim = document.getElementById("sampleClaim");
    const truth = document.getElementById("sampleTruth");
    if (!item || !button || !claim || !truth) return;
    // 样例引用正式对局的描述和真相，翻面始终不影响钱包。
    claim.textContent = item.descriptions[3];
    truth.textContent = item.truths[1];
    button.addEventListener("click", () => {
      truth.hidden = !truth.hidden;
      button.setAttribute("aria-expanded", String(!truth.hidden));
      const label = truth.hidden ? "翻看卖家底牌" : "收起底牌";
      const arrow = button.querySelector("[aria-hidden]");
      button.replaceChildren(document.createTextNode(label + " "));
      if (arrow) button.append(arrow);
    });
  }

  function bindVisualLab() {
    const lab = document.getElementById("visualLab");
    const trust = document.getElementById("labTrust"), doubt = document.getElementById("labDoubt");
    if (!lab || !trust || !doubt) return;
    const presets = { neutral: [25, 20], trust: [85, 15], doubt: [20, 85], conflict: [85, 85] };
    const captions = {
      neutral: "青灰底色、小圆角；对话内容不变。",
      trust: "珊瑚底色、大圆角；对话内容不变。",
      doubt: "青灰底色、轮廓收紧；对话内容不变。",
      conflict: "珊瑚底色、轮廓收紧；对话内容不变。"
    };
    function updateLab() {
      const t = Number(trust.value), d = Number(doubt.value);
      const state = t >= 55 ? d >= 55 ? "conflict" : "trust" : d >= 55 ? "doubt" : "neutral";
      lab.dataset.state = state;
      // 两个维度只改变界面材料；让色温、间距与轮廓分别可见。
      const warmth = t / 100, tension = d / 100;
      const colors = [219 + 36 * warmth - 10 * tension, 233 - 6 * warmth - 5 * tension, 233 - 39 * warmth];
      lab.style.setProperty("--lab-background", `rgb(${colors.map(Math.round).join(",")})`);
      lab.style.setProperty("--lab-radius", `${Math.max(2, 2 + 32 * warmth - 12 * tension)}px`);
      lab.style.setProperty("--lab-gap", `${Math.round(28 - 20 * warmth)}px`);
      document.getElementById("labTrustValue").textContent = String(t);
      document.getElementById("labDoubtValue").textContent = String(d);
      document.getElementById("labCaption").textContent = captions[state];
      document.querySelectorAll("[data-lab-state]").forEach((button) =>
        button.setAttribute("aria-pressed", String(button.dataset.labState === state)));
    }
    document.querySelectorAll("[data-lab-state]").forEach((button) => button.addEventListener("click", () => {
      const changed = button.getAttribute("aria-pressed") !== "true";
      [trust.value, doubt.value] = presets[button.dataset.labState]; updateLab();
      if (changed) window.uiSiteAudio?.play("tick");
    }));
    trust.addEventListener("input", updateLab); doubt.addEventListener("input", updateLab);
    updateLab();
  }

  function bindMotionStudy() {
    const study = document.getElementById("motionStudyCanvas");
    const phaseButtons = [...document.querySelectorAll("[data-motion-phase]")];
    const descriptions = {
      growth: "轮廓先出现，经纬线向两极生长；青灰球稍晚跟随。",
      anticipation: "先向外蓄力，再快速靠近；横向挤压伴随纵向伸展。",
      rebound: "主体回弹逐渐衰减，青灰球延迟跟随。",
      settle: "同一组球体沿弧线缩小、落位，接上稳定构图。"
    };
    let studyPhase = "growth", studyStart = 0, studyActive = false, studyAudible = false, studySoundAt = -1;
    const studyScore = {
      growth: [{ at: .08, name: "pose" }, { at: .5, name: "open", accentMs: 180, durationMs: 240 }, { at: 1.42, name: "motion-land" }],
      anticipation: [{ at: 0, name: "motion-prepare" }, { at: .65, name: "motion-pull", accentMs: 275, durationMs: 550 }, { at: 1.2, name: "motion-land" }],
      rebound: [{ at: .14, name: "motion-land" }, { at: .23, name: "motion-follow" }],
      settle: [{ at: .12, name: "motion-settle" }, { at: 2, name: "motion-land" }]
    };
    const studyDuration = 2.6;
    const studyTime = document.getElementById("studyTime");
    const studyClock = document.getElementById("studyTimeValue");
    const studyPlayback = document.getElementById("studyPlayback");
    if (!study || !studyTime || !studyClock || !studyPlayback) return;
    let studyPosition = studyDuration;
    let frame = 0;
    const smooth = (value) => {
      const x = Math.max(0, Math.min(1, value));
      return x * x * (3 - 2 * x);
    };
    function schedule() {
      if (studyActive && !frame) frame = requestAnimationFrame(tick);
    }
    function tick(now) {
      frame = 0;
      if (!studyActive || document.hidden) return;
      drawStudy((now - studyStart) / 1000);
      if (studyPosition >= studyDuration) stopStudy();
      else schedule();
    }

    function syncStudyPlayback() {
      studyPlayback.hidden = motionPaused();
      studyPlayback.textContent = studyActive ? "暂停" : studyPosition >= studyDuration ? "重播" : "播放";
    }

    function stopStudy() {
      cancelAnimationFrame(frame);
      frame = 0;
      studyActive = false;
      studyAudible = false;
      window.uiSiteAudio?.cancel("study");
      syncStudyPlayback();
    }

    studyTime.addEventListener("input", () => {
      stopStudy();
      drawStudy(Number(studyTime.value));
      syncStudyPlayback();
    });
    studyPlayback.addEventListener("click", () => {
      if (studyActive) { stopStudy(); return; }
      if (motionPaused()) return;
      if (studyPosition >= studyDuration) studyPosition = 0;
      studyStart = performance.now() - studyPosition * 1000;
      studySoundAt = studyPosition;
      studyAudible = true;
      studyActive = true;
      syncStudyPlayback();
      schedule();
    });

    function drawStudy(elapsed) {
      const t = Math.max(0, Math.min(studyDuration, elapsed));
      studyPosition = t;
      const seconds = t.toFixed(2);
      studyTime.value = seconds;
      studyTime.setAttribute("aria-valuetext", seconds + " 秒，共 2.60 秒");
      studyClock.textContent = seconds + " s";
      if (studyAudible && studyActive && !motionPaused()) {
        for (const cue of studyScore[studyPhase]) if (cue.at > studySoundAt && cue.at <= t && t - cue.at < .15) {
          window.uiSiteAudio?.play(cue.name, { ...cue, scope: "study", accentMs: Math.max(0, (cue.accentMs || 0) - (t - cue.at) * 1000),
            variant: phaseButtons.findIndex((item) => item.dataset.motionPhase === studyPhase) });
        }
      }
      studySoundAt = t;
      let pose = {};
      if (studyPhase === "growth") {
        pose = { growthA: 0.14 + 0.86 * smooth(t / 1.3),
          growthB: 0.06 + 0.94 * smooth((t - 0.12) / 1.3), connection: smooth((t - 0.5) / 1.4) };
      } else if (studyPhase === "anticipation") {
        const ready = smooth(t / 0.65), pull = smooth((t - 0.65) / 0.55);
        pose = { distance: (1 + ready * 0.4) * (1 - pull) + 0.48 * pull,
          distanceB: (1 + ready * 0.4) * (1 - pull) + 0.48 * pull,
          squashA: 1 - Math.sin(pull * Math.PI) * 0.12,
          squashB: 1 - Math.sin(pull * Math.PI) * 0.09 };
      } else if (studyPhase === "rebound") {
        const a = Math.sin(t * 9) * Math.exp(-t * 2.9);
        const delay = Math.max(0, t - 0.09);
        const b = Math.sin(delay * 9) * Math.exp(-delay * 2.9);
        pose = { distance: 0.8 + a * 0.25, distanceB: 0.8 + b * 0.22,
          squashA: 1 + a * 0.12, squashB: 1 + b * 0.1 };
      } else {
        const amount = smooth(t / 2), arc = Math.sin(amount * Math.PI);
        pose = { scale: 1.35 - amount * 0.5, x: amount * 0.12,
          y: -arc * 0.09, distance: 1.2 - amount * 0.2, distanceB: 1.2 - amount * 0.2 };
      }
      window.uiRelationVisual?.preview(study, pose, 3.2 + t);
    }
    function playStudy(phase, audible = false) {
      window.uiSiteAudio?.cancel("study"); studyAudible = audible; studySoundAt = -1;
      studyPhase = phase; studyStart = performance.now(); studyActive = !motionPaused();
      phaseButtons.forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.motionPhase === phase)));
      document.getElementById("motionStatus").textContent = descriptions[phase] + (motionPaused() ? " 拖动进度查看静止姿势。" : "");
      if (audible && !studyActive) window.uiSiteAudio?.play("pose", { scope: "study" });
      drawStudy(studyActive ? 0 : studyDuration); syncStudyPlayback(); schedule();
    }
    phaseButtons.forEach((button) => button.addEventListener("click", () => playStudy(button.dataset.motionPhase, true)));

    // 画布离开视口即停；只重绘局部静帧，不改变章节位置或尺寸。
    new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) { stopStudy(); return; }
      drawStudy(studyPosition);
    }).observe(study);
    new ResizeObserver(() => drawStudy(studyPosition)).observe(study);
    function syncMotion() {
      if (motionPaused() || document.hidden || document.getElementById("storyDetail")?.open
        || document.getElementById("introOverlay")?.hidden === false) stopStudy();
      syncStudyPlayback();
    }
    document.addEventListener("visibilitychange", syncMotion);
    reducedMotion.addEventListener("change", syncMotion);
    new MutationObserver(syncMotion).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    const detail = document.getElementById("storyDetail");
    if (detail) new MutationObserver(syncMotion).observe(detail, { attributes: true, attributeFilter: ["open"] });
    drawStudy(studyPosition);
    syncStudyPlayback();
  }

  bindNarrative();
  bindCamera();
  bindSample();
  bindVisualLab();
  bindMotionStudy();
})();

;
(() => {
  "use strict";
  // 三个页面共用同一份本机记录逻辑，首页无需下载研究演示模块。
  function bindEvidence() {
    const storageKey = "ui-story-evidence-v1";
    const setText = (id, value) => {
      const node = document.getElementById(id);
      if (node) node.textContent = value;
    };
    const evidence = { views: 0, entry: 0, started: 0, completed: 0, startIds: [], finishIds: [], feedback: [] };
    let persistent = true, lastFeedback = "", lastRemoteSignature = "", lastRemoteId = "";
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || "null");
      if (saved && typeof saved === "object") {
        for (const key of ["views", "entry", "started", "completed"])
          evidence[key] = Number.isFinite(saved[key]) ? Math.max(0, Math.floor(saved[key])) : 0;
        for (const key of ["startIds", "finishIds"])
          evidence[key] = Array.isArray(saved[key]) ? saved[key].filter((value) => typeof value === "string").slice(-200) : [];
        evidence.feedback = Array.isArray(saved.feedback) ? saved.feedback.filter((item) =>
          item && ["willing", "cautious", "uncertain"].includes(item.impression) && typeof item.comment === "string").slice(-40) : [];
      }
    } catch { persistent = false; }
    const impressions = { willing: "更愿意相信", cautious: "更谨慎", uncertain: "说不清" };
    function updateEvidence() {
      try { localStorage.setItem(storageKey, JSON.stringify(evidence)); } catch { persistent = false; }
      setText("metricViews", evidence.views);
      setText("metricEntry", evidence.entry);
      setText("metricCompleted", evidence.completed);
      setText("metricRate", evidence.started ? `${Math.round(evidence.completed / evidence.started * 100)}%` : "—");
      setText("metricRateLabel", evidence.started ? `完成率 · 开始 ${evidence.started} 局` : "尚未开始对局");
      setText("evidenceStorageNote", persistent ?
        "这些数字仅涵盖当前浏览器。清除浏览器数据后，记录也会清除。" : "当前浏览器无法保存，数字仅在本次打开期间保留。");
      const list = document.getElementById("feedbackList");
      if (!list) return;
      list.replaceChildren();
      evidence.feedback.slice(-3).reverse().forEach((item) => {
        const entry = document.createElement("p");
        const impression = document.createElement("strong");
        impression.textContent = impressions[item.impression];
        const comment = document.createElement("span");
        comment.textContent = item.comment || "未补充文字。";
        entry.append(impression, comment);
        list.append(entry);
      });
    }
    evidence.views++; updateEvidence();
    document.addEventListener("click", (event) => {
      if (event.target.closest("[data-prepare-match], [data-game-entry], a[href='game.html'], a[href^='game.html#']")) { evidence.entry++; updateEvidence(); }
    }, { capture: true });
    document.addEventListener("ui-match-event", ({ detail }) => {
      if (detail.type === "match_start" && !evidence.startIds.includes(detail.matchId)) {
        evidence.started++; evidence.startIds.push(detail.matchId); evidence.startIds = evidence.startIds.slice(-200);
      } else if (detail.type === "settlement" && !evidence.finishIds.includes(detail.matchId)) {
        evidence.completed++; evidence.finishIds.push(detail.matchId); evidence.finishIds = evidence.finishIds.slice(-200);
      } else return;
      updateEvidence();
    });
    document.getElementById("storyFeedback")?.addEventListener("submit", async (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      if (!form.reportValidity()) return;
      const data = new FormData(form);
      const impression = data.get("impression"), comment = String(data.get("comment") || "").trim().slice(0, 280);
      const signature = `${impression}:${comment}`;
      if (signature !== lastFeedback) {
        evidence.feedback.push({ impression, comment, timestamp: new Date().toISOString() });
        evidence.feedback = evidence.feedback.slice(-40); lastFeedback = signature; updateEvidence();
      }
      const submit = form.querySelector('[type="submit"]');
      if (!document.documentElement.hasAttribute("data-recording-service")) {
        setText("feedbackStatus", persistent ? "反馈已保存到当前浏览器，可在本机记录中导出。" : "反馈仅在本页保留，请在关闭前导出。");
        return;
      }
      if (!window.uiRecords) { setText("feedbackStatus", "接收功能未加载，反馈仅保留在本机。刷新后可重试。"); return; }
      if (submit) submit.disabled = true;
      setText("feedbackStatus", "正在提交给设计者…");
      try {
        const result = await window.uiRecords.sendFeedback({ impression, comment }, signature === lastRemoteSignature ? lastRemoteId : undefined);
        lastRemoteSignature = signature; lastRemoteId = result.id || "";
        setText("feedbackStatus", result.state === "sent" ? "已送达设计者，谢谢你的反馈。" : result.state === "pending" ?
          result.persisted ? "暂未送达，已在本机暂存；恢复连接后自动重试。" : "暂未送达，请保持本页打开并稍后重试。" :
          result.state === "full" ? "本机待发送记录已满，请恢复连接后重试。" : "这条反馈未被接收，请检查内容后重试。");
        if (result.state === "sent") window.uiSiteAudio?.play("ack");
        else if (result.state === "full" || result.state === "rejected") window.uiSiteAudio?.play("error");
        if (result.state === "rejected") lastRemoteId = "";
      } catch { setText("feedbackStatus", "暂未确认送达，本机反馈已保留，可稍后重试。"); }
      finally { if (submit) submit.disabled = false; }
    });
    document.addEventListener("ui-record-saved", ({ detail }) => {
      if (detail.id === lastRemoteId) setText("feedbackStatus", "已送达设计者，谢谢你的反馈。");
    });
    document.addEventListener("ui-record-rejected", ({ detail }) => {
      if (detail.id === lastRemoteId) {
        lastRemoteId = "";
        setText("feedbackStatus", "这条反馈未被接收，请检查内容后重试。");
      }
    });
    document.getElementById("exportEvidence")?.addEventListener("click", () => {
      const data = { scope: "当前浏览器本机记录，非全站或独立访客统计", exportedAt: new Date().toISOString(),
        views: evidence.views, entryClicks: evidence.entry, started: evidence.started, completed: evidence.completed,
        feedback: evidence.feedback };
      const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json;charset=utf-8" }));
      const link = document.createElement("a"); link.href = url; link.download = "信界-本机体验记录.json";
      link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
  }

  bindEvidence();
})();

;
(() => {
  "use strict";
  const remote = document.documentElement.hasAttribute("data-recording-service");
  const notice = document.querySelector(".feedback-notice");
  const submit = document.querySelector('#storyFeedback [type="submit"]');
  if (notice) notice.textContent = remote ? "反馈将发送给设计者，用于改进作品。请勿填写个人信息。" : "反馈保存在当前浏览器，可导出本机记录。请勿填写个人信息。";
  if (submit) submit.textContent = remote ? "提交反馈" : "保存反馈";
  const sections = [...document.querySelectorAll(".about-content > section[id]")];
  const links = [...document.querySelectorAll(".about-sidebar nav a")];
  let queued = false;
  function update() {
    queued = false;
    const readingY = Math.min(innerHeight * .35, 220);
    const current = [...sections].reverse().find(section => section.getBoundingClientRect().top <= readingY) || sections[0];
    links.forEach(link => {
      if (link.hash === `#${current?.id}`) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }
  addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
  update();
})();
