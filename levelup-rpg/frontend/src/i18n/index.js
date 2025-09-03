import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      welcome: "Welcome to LevelUP Coder!",
      level: "Level",
      experience: "Experience",
      coins: "Coins",
      gems: "Gems",
      login: "Login",
      register: "Register",
      logout: "Logout",
      username: "Username",
      email: "Email",
      password: "Password",
      confirmPassword: "Confirm Password",
      dashboard: "Dashboard",
      codingMode: "Coding Mode",
      dungeons: "Dungeons",
      challenges: "Challenges",
      quests: "Quests",
      shop: "Shop",
      inventory: "Inventory",
      leaderboard: "Leaderboard",
      profile: "Profile",
      settings: "Settings",
      
      auth: {
        loginTitle: "Login to Your Account",
        registerTitle: "Create New Account",
        loginSuccess: "Login successful!",
        registerSuccess: "Registration successful!",
        loginError: "Invalid credentials",
        registerError: "Registration failed",
        alreadyHaveAccount: "Already have an account?",
        noAccount: "Don't have an account?",
        preferredLanguage: "Preferred Language"
      },
      
      coding: {
        startSession: "Start Coding Session",
        endSession: "End Session",
        projectName: "Project Name",
        language: "Programming Language",
        linesWritten: "Lines Written",
        charactersTyped: "Characters Typed",
        filesModified: "Files Modified",
        sessionActive: "Session Active",
        timeElapsed: "Time Elapsed",
        xpEarned: "XP Earned",
        coinsEarned: "Coins Earned",
        streak: "Coding Streak",
        todayTime: "Today's Coding Time"
      },
      
      dungeon: {
        enterDungeon: "Enter Dungeon",
        difficulty: "Difficulty",
        requiredLevel: "Required Level",
        rewards: "Rewards",
        challenges: "Challenges",
        completed: "Completed",
        inProgress: "In Progress",
        locked: "Locked",
        timeLimit: "Time Limit",
        boss: "Boss Battle"
      },
      
      quest: {
        daily: "Daily Quests",
        weekly: "Weekly Quests",
        monthly: "Monthly Quests",
        special: "Special Events",
        progress: "Progress",
        claim: "Claim Reward",
        complete: "Complete",
        requirements: "Requirements",
        rewards: "Rewards",
        timeRemaining: "Time Remaining",
        new: "New Quest Available!"
      },
      
      shop: {
        categories: "Categories",
        all: "All Items",
        hats: "Hats",
        clothes: "Clothes",
        weapons: "Weapons",
        accessories: "Accessories",
        backgrounds: "Backgrounds",
        effects: "Effects",
        pets: "Pets",
        purchase: "Purchase",
        equip: "Equip",
        unequip: "Unequip",
        owned: "Owned",
        price: "Price",
        rarity: "Rarity",
        insufficientFunds: "Insufficient funds",
        purchaseSuccess: "Purchase successful!",
        equipSuccess: "Item equipped!"
      },
      
      challenges: {
        ctf: "Capture The Flag",
        bugBounty: "Bug Bounty",
        systemDesign: "System Design",
        algorithm: "Algorithm",
        submit: "Submit Solution",
        hints: "Hints",
        testCases: "Test Cases",
        timeLimit: "Time Limit",
        solved: "Solved",
        unsolved: "Unsolved",
        leaderboard: "Challenge Leaderboard"
      },
      
      stats: {
        totalXP: "Total XP",
        totalTime: "Total Coding Time",
        challengesCompleted: "Challenges Completed",
        dungeonsCleared: "Dungeons Cleared",
        highestStreak: "Highest Streak",
        rank: "Global Rank"
      }
    }
  },
  
  ko: {
    translation: {
      welcome: "LevelUP 코더에 오신 것을 환영합니다!",
      level: "레벨",
      experience: "경험치",
      coins: "코인",
      gems: "젬",
      login: "로그인",
      register: "회원가입",
      logout: "로그아웃",
      username: "사용자명",
      email: "이메일",
      password: "비밀번호",
      confirmPassword: "비밀번호 확인",
      dashboard: "대시보드",
      codingMode: "코딩 모드",
      dungeons: "던전",
      challenges: "챌린지",
      quests: "퀘스트",
      shop: "상점",
      inventory: "인벤토리",
      leaderboard: "리더보드",
      profile: "프로필",
      settings: "설정",
      
      auth: {
        loginTitle: "계정에 로그인",
        registerTitle: "새 계정 만들기",
        loginSuccess: "로그인 성공!",
        registerSuccess: "회원가입 성공!",
        loginError: "잘못된 인증 정보",
        registerError: "회원가입 실패",
        alreadyHaveAccount: "이미 계정이 있으신가요?",
        noAccount: "계정이 없으신가요?",
        preferredLanguage: "선호 언어"
      },
      
      coding: {
        startSession: "코딩 세션 시작",
        endSession: "세션 종료",
        projectName: "프로젝트 이름",
        language: "프로그래밍 언어",
        linesWritten: "작성한 줄 수",
        charactersTyped: "입력한 문자 수",
        filesModified: "수정한 파일 수",
        sessionActive: "세션 진행 중",
        timeElapsed: "경과 시간",
        xpEarned: "획득 경험치",
        coinsEarned: "획득 코인",
        streak: "연속 코딩",
        todayTime: "오늘 코딩 시간"
      },
      
      dungeon: {
        enterDungeon: "던전 입장",
        difficulty: "난이도",
        requiredLevel: "요구 레벨",
        rewards: "보상",
        challenges: "도전 과제",
        completed: "완료",
        inProgress: "진행 중",
        locked: "잠김",
        timeLimit: "시간 제한",
        boss: "보스 전투"
      },
      
      quest: {
        daily: "일일 퀘스트",
        weekly: "주간 퀘스트",
        monthly: "월간 퀘스트",
        special: "특별 이벤트",
        progress: "진행도",
        claim: "보상 받기",
        complete: "완료",
        requirements: "요구사항",
        rewards: "보상",
        timeRemaining: "남은 시간",
        new: "새 퀘스트 등장!"
      },
      
      shop: {
        categories: "카테고리",
        all: "모든 아이템",
        hats: "모자",
        clothes: "옷",
        weapons: "무기",
        accessories: "액세서리",
        backgrounds: "배경",
        effects: "효과",
        pets: "펫",
        purchase: "구매",
        equip: "장착",
        unequip: "장착 해제",
        owned: "보유 중",
        price: "가격",
        rarity: "희귀도",
        insufficientFunds: "잔액 부족",
        purchaseSuccess: "구매 완료!",
        equipSuccess: "장착 완료!"
      },
      
      challenges: {
        ctf: "CTF",
        bugBounty: "버그 바운티",
        systemDesign: "시스템 설계",
        algorithm: "알고리즘",
        submit: "답안 제출",
        hints: "힌트",
        testCases: "테스트 케이스",
        timeLimit: "시간 제한",
        solved: "해결됨",
        unsolved: "미해결",
        leaderboard: "챌린지 리더보드"
      },
      
      stats: {
        totalXP: "총 경험치",
        totalTime: "총 코딩 시간",
        challengesCompleted: "완료한 챌린지",
        dungeonsCleared: "클리어한 던전",
        highestStreak: "최고 연속 기록",
        rank: "글로벌 랭킹"
      }
    }
  },
  
  ja: {
    translation: {
      welcome: "LevelUPコーダーへようこそ！",
      level: "レベル",
      experience: "経験値",
      coins: "コイン",
      gems: "ジェム",
      login: "ログイン",
      register: "登録",
      logout: "ログアウト",
      username: "ユーザー名",
      email: "メール",
      password: "パスワード",
      confirmPassword: "パスワード確認",
      dashboard: "ダッシュボード",
      codingMode: "コーディングモード",
      dungeons: "ダンジョン",
      challenges: "チャレンジ",
      quests: "クエスト",
      shop: "ショップ",
      inventory: "インベントリ",
      leaderboard: "リーダーボード",
      profile: "プロフィール",
      settings: "設定",
      
      auth: {
        loginTitle: "アカウントにログイン",
        registerTitle: "新規アカウント作成",
        loginSuccess: "ログイン成功！",
        registerSuccess: "登録成功！",
        loginError: "認証情報が無効です",
        registerError: "登録失敗",
        alreadyHaveAccount: "すでにアカウントをお持ちですか？",
        noAccount: "アカウントをお持ちでないですか？",
        preferredLanguage: "希望言語"
      },
      
      coding: {
        startSession: "コーディングセッション開始",
        endSession: "セッション終了",
        projectName: "プロジェクト名",
        language: "プログラミング言語",
        linesWritten: "書いた行数",
        charactersTyped: "入力文字数",
        filesModified: "変更ファイル数",
        sessionActive: "セッション中",
        timeElapsed: "経過時間",
        xpEarned: "獲得XP",
        coinsEarned: "獲得コイン",
        streak: "連続コーディング",
        todayTime: "今日のコーディング時間"
      },
      
      dungeon: {
        enterDungeon: "ダンジョン入場",
        difficulty: "難易度",
        requiredLevel: "必要レベル",
        rewards: "報酬",
        challenges: "チャレンジ",
        completed: "完了",
        inProgress: "進行中",
        locked: "ロック",
        timeLimit: "時間制限",
        boss: "ボス戦"
      },
      
      quest: {
        daily: "デイリークエスト",
        weekly: "ウィークリークエスト",
        monthly: "マンスリークエスト",
        special: "特別イベント",
        progress: "進捗",
        claim: "報酬を受け取る",
        complete: "完了",
        requirements: "要件",
        rewards: "報酬",
        timeRemaining: "残り時間",
        new: "新しいクエスト！"
      },
      
      shop: {
        categories: "カテゴリー",
        all: "全アイテム",
        hats: "帽子",
        clothes: "服",
        weapons: "武器",
        accessories: "アクセサリー",
        backgrounds: "背景",
        effects: "エフェクト",
        pets: "ペット",
        purchase: "購入",
        equip: "装備",
        unequip: "装備解除",
        owned: "所有",
        price: "価格",
        rarity: "レアリティ",
        insufficientFunds: "資金不足",
        purchaseSuccess: "購入成功！",
        equipSuccess: "装備成功！"
      }
    }
  },
  
  zh: {
    translation: {
      welcome: "欢迎来到LevelUP编码器！",
      level: "等级",
      experience: "经验值",
      coins: "金币",
      gems: "宝石",
      login: "登录",
      register: "注册",
      logout: "登出",
      username: "用户名",
      email: "邮箱",
      password: "密码",
      confirmPassword: "确认密码",
      dashboard: "仪表板",
      codingMode: "编码模式",
      dungeons: "地下城",
      challenges: "挑战",
      quests: "任务",
      shop: "商店",
      inventory: "背包",
      leaderboard: "排行榜",
      profile: "个人资料",
      settings: "设置",
      
      auth: {
        loginTitle: "登录账户",
        registerTitle: "创建新账户",
        loginSuccess: "登录成功！",
        registerSuccess: "注册成功！",
        loginError: "凭据无效",
        registerError: "注册失败",
        alreadyHaveAccount: "已有账户？",
        noAccount: "没有账户？",
        preferredLanguage: "首选语言"
      },
      
      coding: {
        startSession: "开始编码会话",
        endSession: "结束会话",
        projectName: "项目名称",
        language: "编程语言",
        linesWritten: "编写行数",
        charactersTyped: "输入字符数",
        filesModified: "修改文件数",
        sessionActive: "会话进行中",
        timeElapsed: "已用时间",
        xpEarned: "获得经验",
        coinsEarned: "获得金币",
        streak: "连续编码",
        todayTime: "今日编码时间"
      },
      
      dungeon: {
        enterDungeon: "进入地下城",
        difficulty: "难度",
        requiredLevel: "所需等级",
        rewards: "奖励",
        challenges: "挑战",
        completed: "已完成",
        inProgress: "进行中",
        locked: "已锁定",
        timeLimit: "时间限制",
        boss: "Boss战"
      },
      
      quest: {
        daily: "每日任务",
        weekly: "每周任务",
        monthly: "每月任务",
        special: "特别活动",
        progress: "进度",
        claim: "领取奖励",
        complete: "完成",
        requirements: "要求",
        rewards: "奖励",
        timeRemaining: "剩余时间",
        new: "新任务！"
      },
      
      shop: {
        categories: "分类",
        all: "所有物品",
        hats: "帽子",
        clothes: "服装",
        weapons: "武器",
        accessories: "配饰",
        backgrounds: "背景",
        effects: "特效",
        pets: "宠物",
        purchase: "购买",
        equip: "装备",
        unequip: "卸下",
        owned: "已拥有",
        price: "价格",
        rarity: "稀有度",
        insufficientFunds: "资金不足",
        purchaseSuccess: "购买成功！",
        equipSuccess: "装备成功！"
      }
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: localStorage.getItem('language') || 'en',
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;