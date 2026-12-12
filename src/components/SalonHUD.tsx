import { useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  ClipboardCheck,
  Compass,
  Crown,
  DoorOpen,
  Droplets,
  Gift,
  Moon,
  Palette,
  RefreshCw,
  Scissors,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Sunrise,
  Volume2,
  X,
} from 'lucide-react';
import type { InteractiveId, SalonMissionProgress, SalonModalKind, TeleportZone, TimeOfDay } from '../salon/types';

interface SalonHUDProps {
  timeOfDay: TimeOfDay;
  onTimeOfDayChange: (mode: TimeOfDay) => void;
  doorOpen: boolean;
  onToggleDoor: () => void;
  currentZoneLabel: string;
  nearInteractive: InteractiveId | null;
  teleportZones: TeleportZone[];
  onTeleport: (zone: TeleportZone) => void;
  activeModal: SalonModalKind;
  onTriggerContextAction: (target: InteractiveId) => void;
  onCloseModal: () => void;
  onStepInsideSalon: () => void;
  joystickVectorRef: { current: { x: number; y: number } };
  missionProgress: SalonMissionProgress;
  onRecordAction: (actionId: string) => void;
}

const TIME_MODES: Array<{ id: TimeOfDay; label: string; icon: typeof Sun }> = [
  { id: 'day', label: '白天', icon: Sun },
  { id: 'dusk', label: '黃昏', icon: Sunrise },
  { id: 'night', label: '夜晚夜景', icon: Moon },
];

const DAILY_PICKS = [
  {
    code: '01',
    jp: '空気感レイヤーカット',
    zh: '空氣感層次剪髮（含舒壓洗吹造型）',
    price: '¥5,500',
  },
  {
    code: '02',
    jp: 'さくら艶ケアカラー',
    zh: '櫻花光澤護色染（低刺激植物配方）',
    price: '¥8,800',
  },
  {
    code: '03',
    jp: '極上炭酸ヘッドスパ',
    zh: '碳酸泉深層頭皮 SPA 按摩（30分鐘）',
    price: '¥4,200',
  },
];

const STYLE_CATALOG = [
  {
    id: 'short-bob',
    jp: 'ショートボブ',
    zh: '輕盈日系短鮑伯',
    desc: '俐落小顏輪廓，適合細軟髮質與日常吹整',
  },
  {
    id: 'medium-layer',
    jp: 'ミディアムレイヤー',
    zh: '肩上空氣感中長層次',
    desc: '鎖骨長度自然外翹與內彎，最具日系透明感',
  },
  {
    id: 'long-wave',
    jp: 'ロングウェーブ',
    zh: '慵懶光澤長捲髮',
    desc: '搭配護色修護呈現柔和絲緞捲度',
  },
];

const COLOR_SWATCHES = [
  { id: 'natural-brown', name: 'ナチュラルブラウン（自然棕）', hex: '#6e4d38' },
  { id: 'ash-beige', name: 'アッシュベージュ（霧感奶茶）', hex: '#947c67' },
  { id: 'sakura-brown', name: 'さくらピンクブラウン（櫻花粉棕）', hex: '#8c6368' },
  { id: 'dark-espresso', name: 'ダークエスプレッソ（深焙黑茶）', hex: '#382820' },
];

const CUT_PRESETS = [
  {
    id: 'bangs-light',
    jp: '前髪目の上＋毛先軽め',
    zh: '瀏海齊眉眼上，髮尾輕盈打薄',
  },
  {
    id: 'clavicle-layer',
    jp: '鎖骨空気感レイヤー',
    zh: '鎖骨高度柔和層次，修飾臉型',
  },
  {
    id: 'glossy-bob',
    jp: 'まとまりボブ整え',
    zh: '俐落內彎鮑伯，強調柔順光澤',
  },
];

const BLOWDRY_TOOLS = [
  {
    id: 'ion-dryer',
    label: '負離子吹風機柔順吹整',
    note: 'ドライヤー · 低熱風定型毛流，減少毛躁',
  },
  {
    id: 'curling-iron',
    label: '陶瓷電棒捲微外翹',
    note: 'カールアイロン · 打造髮尾輕盈空氣彎度',
  },
  {
    id: 'flat-iron',
    label: '直髮離子夾絲緞光澤',
    note: 'ストレートアイロン · 撫平毛鱗片呈現鏡面質感',
  },
];

const SPA_OILS = [
  {
    id: 'sakura-herb',
    jp: 'さくら草本精油',
    zh: '溫和舒緩敏感頭皮，花草清香',
  },
  {
    id: 'lavender',
    jp: 'ラベンダー精油',
    zh: '深層放鬆助眠，柔順保濕髮絲',
  },
  {
    id: 'citrus-mint',
    jp: 'シトラスミント',
    zh: '碳酸微涼暢通毛孔，醒腦舒壓',
  },
];

const SPA_RITUAL_STEPS = [
  {
    id: 'rinse',
    label: '溫水洗淨',
    detail: '細緻胺基酸泡沫輕柔帶走頭皮多餘油脂，不拉扯髮絲。',
  },
  {
    id: 'towel',
    label: '熱毛巾敷頸',
    detail: '自保溫蒸箱取出 42°C 溫熱毛巾敷於後頸與額際，釋放肩頸緊繃。',
  },
  {
    id: 'massage',
    label: '精油按摩 SPA',
    detail: '搭配奈米微霧蒸氣軟化角質，以指腹深層穴位揉壓舒緩頭皮。',
  },
];

const FASHION_COLORS = [
  {
    id: 'ash-gray',
    jp: 'アッシュグレー',
    zh: '霧感亞麻灰',
    hex: '#6d7379',
    grams: '45.0g',
  },
  {
    id: 'milk-tea',
    jp: 'ミルクティーベージュ',
    zh: '透明感奶茶米棕',
    hex: '#b39b81',
    grams: '45.0g',
  },
  {
    id: 'pink-brown',
    jp: 'ピンクブラウン',
    zh: '櫻花粉調暖棕',
    hex: '#95676c',
    grams: '40.0g',
  },
  {
    id: 'dark-choco',
    jp: 'ダークチョコ',
    zh: '深焙濃郁可可棕',
    hex: '#473125',
    grams: '50.0g',
  },
];

const TESTER_FRAGRANCES = [
  {
    id: 'citrus',
    jp: 'シトラスウッド',
    zh: '柑橘木質（輕盈不扁塌）',
    note: '適合細軟髮質，清甜佛手柑與雪松木質香調',
    swatch: '#9c6738',
  },
  {
    id: 'white-tea',
    jp: 'ホワイトティー',
    zh: '白茶花香（深層保濕）',
    note: '適合乾燥毛躁髮質，柔和白茶與白茉莉清香',
    swatch: '#718d75',
  },
  {
    id: 'sakura',
    jp: 'さくらベリー',
    zh: '櫻花果香（染燙護色）',
    note: '適合染燙受損髮質，撫平毛鱗片散發春櫻果甜',
    swatch: '#c2838c',
  },
];

const GIFT_SETS = [
  {
    id: 'duo-box',
    jp: 'シャンプートリートメントギフト',
    zh: '洗護雙享緞帶禮盒（附乾燥櫻花賀卡）',
    price: '¥7,400',
  },
  {
    id: 'travel-kit',
    jp: 'ヘッドスパトラベルセット',
    zh: '頭皮養護旅用禮盒（護髮油＋胺基酸旅行瓶）',
    price: '¥4,800',
  },
];

const VIP_COURSES = [
  {
    id: 'cut-spa',
    jp: '極上個室カット＋ヘッドスパ',
    zh: '首席剪髮＋包廂私人洗護SPA（90分）',
    price: '¥16,500',
  },
  {
    id: 'color-care',
    jp: '艶カラー＋シルク補修ケア',
    zh: 'VIP專屬護色染＋絲緞修護療程（120分）',
    price: '¥21,000',
  },
];

const VIP_REFRESHMENTS = [
  { id: 'sakura-tea', label: '櫻花花草茶＋櫻餅和菓子' },
  { id: 'matcha-set', label: '宇治熱抹茶＋季節生菓子' },
];

const PREP_NOTES = [
  {
    id: 'layer-note',
    jp: '鎖骨レイヤー設計ノート',
    zh: '45° 層次裁剪角度與前髪輕盈打薄手稿',
    detail: '搭配假人頭模型演練鎖骨層次線條，確認後腦杓圓潤飽滿度。',
  },
  {
    id: 'color-note',
    jp: 'VIP 專屬調色紀錄表',
    zh: '奶茶棕 45g ＋ 3% 雙氧乳低刺激配方筆記',
    detail: '記錄顧客上回髮根新生度與護髮精油過敏原備忘，確保零誤差。',
  },
];

const TOWEL_BATCHES = [
  {
    id: 'cream',
    jp: 'クリーム綿タオル',
    zh: '米白色（臉部・頸部蒸氣敷用）',
    swatch: '#dfd5c6',
  },
  {
    id: 'gray',
    jp: 'ライトグレータオル',
    zh: '淺灰色（剪髮與洗護擦拭專用）',
    swatch: '#a6aaaf',
  },
  {
    id: 'brown',
    jp: 'ダークブラウンタオル',
    zh: '深棕色（染髮・護色包頭專用）',
    swatch: '#543f31',
  },
];

const TOUR_HOTSPOTS_LIST: Array<{
  code: string;
  jp: string;
  zh: string;
  target: InteractiveId;
  teleportId: string;
}> = [
  { code: '01', jp: 'お店の外観と横断歩道', zh: '街景外觀與斑馬線', target: 'recommend-board', teleportId: 'exterior' },
  { code: '02', jp: '入り口と受付カウンター', zh: '迎賓玄關與預約櫃檯', target: 'reception-desk', teleportId: 'entrance-reception' },
  { code: '03', jp: 'ヘアスタイル相談ウォール', zh: '髮型風格諮詢牆', target: 'lookbook-wall', teleportId: 'lookbook-wall' },
  { code: '04', jp: 'カット・スタイリングブース', zh: '剪髮造型鏡台區', target: 'styling-station', teleportId: 'styling' },
  { code: '05', jp: 'シャンプーブース', zh: '洗髮護髮按摩區', target: 'shampoo-booth', teleportId: 'shampoo' },
  { code: '06', jp: 'カラー・パーマバー', zh: '染燙調配吧台區', target: 'color-bar', teleportId: 'color' },
  { code: '07', jp: 'ヘアケア棚・VIP・準備室', zh: '美髮產品與VIP/準備室', target: 'retail-shelf', teleportId: 'retail' },
  { code: '08', jp: 'お手洗い・ランドリー室', zh: '洗手間與後場毛巾間', target: 'laundry-restroom', teleportId: 'laundry' },
];

export function SalonHUD({
  timeOfDay,
  onTimeOfDayChange,
  doorOpen,
  onToggleDoor,
  currentZoneLabel,
  nearInteractive,
  teleportZones,
  onTeleport,
  activeModal,
  onTriggerContextAction,
  onCloseModal,
  onStepInsideSalon,
  joystickVectorRef,
  missionProgress,
  onRecordAction,
}: SalonHUDProps) {
  // Top-right control panel MUST be collapsed by default
  const [panelOpen, setPanelOpen] = useState(false);
  const [speakingId, setSpeakingId] = useState<'vocab' | 'sentence' | null>(null);
  const [selectedStylist, setSelectedStylist] = useState<'佐藤 (Sato)' | '鈴木 (Suzuki)' | '高橋 (Takahashi)'>('佐藤 (Sato)');
  const [checkedIn, setCheckedIn] = useState(false);
  const [selectedStyleId, setSelectedStyleId] = useState<string>('medium-layer');
  const [selectedColorId, setSelectedColorId] = useState<string>('natural-brown');
  const [selectedCutId, setSelectedCutId] = useState<string>('bangs-light');
  const [selectedToolId, setSelectedToolId] = useState<string>('ion-dryer');
  const [stylingDone, setStylingDone] = useState(false);
  const [waterTemp, setWaterTemp] = useState<'38°C' | '40°C'>('38°C');
  const [selectedOilId, setSelectedOilId] = useState<string>('sakura-herb');
  const [spaPhase, setSpaPhase] = useState<string>('rinse');
  const [selectedMixColorId, setSelectedMixColorId] = useState<string>('milk-tea');
  const [oxidantLevel, setOxidantLevel] = useState<'3%' | '6%'>('3%');
  const [colorStep, setColorStep] = useState<'ready' | 'mixed' | 'heating'>('ready');
  const [selectedFragranceId, setSelectedFragranceId] = useState<string>('white-tea');
  const [selectedGiftSetId, setSelectedGiftSetId] = useState<string>('duo-box');
  const [retailStep, setRetailStep] = useState<'browse' | 'tested' | 'wrapped'>('browse');
  const [vipCourseId, setVipCourseId] = useState<string>('cut-spa');
  const [vipTeaId, setVipTeaId] = useState<string>('sakura-tea');
  const [vipConfirmed, setVipConfirmed] = useState(false);
  const [selectedNoteId, setSelectedNoteId] = useState<string>('layer-note');
  const [prepReady, setPrepReady] = useState(false);
  const [selectedTowelBatchId, setSelectedTowelBatchId] = useState<string>('cream');
  const [laundryDone, setLaundryDone] = useState(false);

  // Virtual Joystick state
  const joyBaseRef = useRef<HTMLDivElement | null>(null);
  const joyPointerId = useRef<number | null>(null);
  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });

  const speakJapanese = (text: string, id: 'vocab' | 'sentence') => {
    setSpeakingId(id);
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = 'ja-JP';
        utter.rate = 0.92;
        utter.pitch = 1.02;
        const voices = window.speechSynthesis.getVoices();
        const jaVoice = voices.find((v) => v.lang.toLowerCase().startsWith('ja'));
        if (jaVoice) {
          utter.voice = jaVoice;
        }
        utter.onend = () => setSpeakingId(null);
        utter.onerror = () => setSpeakingId(null);
        window.speechSynthesis.speak(utter);
        window.setTimeout(() => {
          setSpeakingId((curr) => (curr === id ? null : curr));
        }, 3600);
        return;
      }
    } catch {
      // Fallback below
    }
    window.setTimeout(() => setSpeakingId(null), 1200);
  };

  const updateJoystickFromEvent = (clientX: number, clientY: number) => {
    const base = joyBaseRef.current;
    if (!base) return;
    const rect = base.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxRadius = rect.width * 0.36;

    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxRadius && dist > 0) {
      dx = (dx / dist) * maxRadius;
      dy = (dy / dist) * maxRadius;
    }

    setKnobOffset({ x: dx, y: dy });
    joystickVectorRef.current = {
      x: dx / maxRadius,
      y: dy / maxRadius,
    };
  };

  const resetJoystick = () => {
    joyPointerId.current = null;
    setKnobOffset({ x: 0, y: 0 });
    joystickVectorRef.current = { x: 0, y: 0 };
  };

  const renderContextButton = () => {
    if (!nearInteractive || activeModal !== null) return null;

    if (nearInteractive === 'reception-desk') {
      return (
        <button
          type="button"
          onClick={() => onTriggerContextAction('reception-desk')}
          className="flex items-center gap-2 rounded-full bg-[#241c19]/95 hover:bg-[#322723] px-4 py-2.5 sm:px-5 sm:py-3 text-xs sm:text-sm font-semibold text-[#fbf4eb] border border-[#e49aa5]/55 shadow-2xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ClipboardCheck className="w-4 h-4 text-[#eb9fa9] shrink-0" />
          <span>📋 辦理預約報到並填寫髮型需求諮詢表</span>
        </button>
      );
    }

    if (nearInteractive === 'lookbook-wall') {
      return (
        <button
          type="button"
          onClick={() => onTriggerContextAction('lookbook-wall')}
          className="flex items-center gap-2 rounded-full bg-[#241c19]/95 hover:bg-[#322723] px-4 py-2.5 sm:px-5 sm:py-3 text-xs sm:text-sm font-semibold text-[#fbf4eb] border border-[#e49aa5]/55 shadow-2xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-[#eb9fa9] shrink-0" />
          <span>💇‍♀️ 翻閱髮型型錄並諮詢理想髮長與髮色</span>
        </button>
      );
    }

    if (nearInteractive === 'styling-station') {
      return (
        <button
          type="button"
          onClick={() => onTriggerContextAction('styling-station')}
          className="flex items-center gap-2 rounded-full bg-[#241c19]/95 hover:bg-[#322723] px-4 py-2.5 sm:px-5 sm:py-3 text-xs sm:text-sm font-semibold text-[#fbf4eb] border border-[#e49aa5]/55 shadow-2xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Scissors className="w-4 h-4 text-[#eb9fa9] shrink-0" />
          <span>✂️ 入座剪髮鏡台體驗層次修剪與吹整造型</span>
        </button>
      );
    }

    if (nearInteractive === 'shampoo-booth') {
      return (
        <button
          type="button"
          onClick={() => onTriggerContextAction('shampoo-booth')}
          className="flex items-center gap-2 rounded-full bg-[#241c19]/95 hover:bg-[#322723] px-4 py-2.5 sm:px-5 sm:py-3 text-xs sm:text-sm font-semibold text-[#fbf4eb] border border-[#e49aa5]/55 shadow-2xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Droplets className="w-4 h-4 text-[#eb9fa9] shrink-0" />
          <span>🧴 躺上洗髮床體驗溫熱洗髮與頭皮 SPA 按摩</span>
        </button>
      );
    }

    if (nearInteractive === 'color-bar') {
      return (
        <button
          type="button"
          onClick={() => onTriggerContextAction('color-bar')}
          className="flex items-center gap-2 rounded-full bg-[#241c19]/95 hover:bg-[#322723] px-4 py-2.5 sm:px-5 sm:py-3 text-xs sm:text-sm font-semibold text-[#fbf4eb] border border-[#e49aa5]/55 shadow-2xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Palette className="w-4 h-4 text-[#eb9fa9] shrink-0" />
          <span>🎨 挑選時尚髮色並調配染膏進行溫控護色</span>
        </button>
      );
    }

    if (nearInteractive === 'retail-shelf') {
      return (
        <button
          type="button"
          onClick={() => onTriggerContextAction('retail-shelf')}
          className="flex items-center gap-2 rounded-full bg-[#241c19]/95 hover:bg-[#322723] px-4 py-2.5 sm:px-5 sm:py-3 text-xs sm:text-sm font-semibold text-[#fbf4eb] border border-[#e49aa5]/55 shadow-2xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Gift className="w-4 h-4 text-[#eb9fa9] shrink-0" />
          <span>💧 試用植萃護髮油並挑選適合髮質的洗護禮盒</span>
        </button>
      );
    }

    if (nearInteractive === 'vip-suite') {
      return (
        <button
          type="button"
          onClick={() => onTriggerContextAction('vip-suite')}
          className="flex items-center gap-2 rounded-full bg-[#241c19]/95 hover:bg-[#322723] px-4 py-2.5 sm:px-5 sm:py-3 text-xs sm:text-sm font-semibold text-[#fbf4eb] border border-[#e49aa5]/55 shadow-2xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Crown className="w-4 h-4 text-[#eb9fa9] shrink-0" />
          <span>👑 預約體驗 VIP 獨立包廂一站式剪護與茶點服務</span>
        </button>
      );
    }

    if (nearInteractive === 'prep-room') {
      return (
        <button
          type="button"
          onClick={() => onTriggerContextAction('prep-room')}
          className="flex items-center gap-2 rounded-full bg-[#241c19]/95 hover:bg-[#322723] px-4 py-2.5 sm:px-5 sm:py-3 text-xs sm:text-sm font-semibold text-[#fbf4eb] border border-[#e49aa5]/55 shadow-2xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <BookOpen className="w-4 h-4 text-[#eb9fa9] shrink-0" />
          <span>📒 檢視造型師技術筆記並整理美髮備品</span>
        </button>
      );
    }

    if (nearInteractive === 'laundry-restroom') {
      return (
        <button
          type="button"
          onClick={() => onTriggerContextAction('laundry-restroom')}
          className="flex items-center gap-2 rounded-full bg-[#241c19]/95 hover:bg-[#322723] px-4 py-2.5 sm:px-5 sm:py-3 text-xs sm:text-sm font-semibold text-[#fbf4eb] border border-[#e49aa5]/55 shadow-2xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RefreshCw className="w-4 h-4 text-[#eb9fa9] shrink-0" />
          <span>🧺 補充乾淨熱毛巾捲並整理後場洗滌備品</span>
        </button>
      );
    }

    return (
      <button
        type="button"
        onClick={() => onTriggerContextAction(nearInteractive)}
        className="flex items-center gap-2 rounded-full bg-[#241c19]/95 hover:bg-[#322723] px-4 py-2.5 sm:px-5 sm:py-3 text-xs sm:text-sm font-semibold text-[#fbf4eb] border border-[#e49aa5]/55 shadow-2xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Scissors className="w-4 h-4 text-[#eb9fa9] shrink-0" />
        <span>✂️ 查看今日造型推薦並走進沙龍</span>
      </button>
    );
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between">
      {/* Top Row: Minimal Title (Left) + Default-Collapsed Control Capsule (Right) */}
      <div className="flex items-start justify-between gap-4 p-4 sm:p-5">
        {/* Top-left static salon brand mark (zero pills, zero pulsing dots) */}
        <div className="pointer-events-auto rounded-lg bg-[#181412]/88 px-3.5 py-2.5 border border-white/12 shadow-lg">
          <div className="font-salon-serif text-sm sm:text-base font-bold tracking-wide text-[#f6eee4] whitespace-nowrap">
            ヘアサロン・さくら
          </div>
          <div className="mt-0.5 flex items-center gap-1.5 text-[11px] sm:text-xs text-[#cbbba8] whitespace-nowrap">
            <span>HAIR SALON SAKURA</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#e7b2ba]">{currentZoneLabel}</span>
          </div>
        </div>

        {/* Top-right Collapsible Control Panel (Collapsed by default, max-height 55vh) */}
        <div className="pointer-events-auto flex flex-col items-end">
          <button
            type="button"
            onClick={() => setPanelOpen((prev) => !prev)}
            aria-expanded={panelOpen}
            className="flex items-center gap-2 rounded-full bg-[#181412]/92 px-3.5 py-2 text-xs sm:text-sm font-medium text-[#f5ede3] border border-white/15 shadow-lg hover:bg-[#241e1b] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#e49aa5]" />
            <span>場景控制</span>
            <span aria-hidden="true" className="text-white/30">·</span>
            <span className="text-[#d6c5b3]">
              {TIME_MODES.find((t) => t.id === timeOfDay)?.label}
            </span>
            {panelOpen ? (
              <ChevronUp className="w-3.5 h-3.5 text-[#cbbba8]" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 text-[#cbbba8]" />
            )}
          </button>

          {panelOpen && (
            <div className="mt-2 w-72 sm:w-80 max-h-[55vh] overflow-y-auto rounded-xl bg-[#181412]/94 p-4 border border-white/15 shadow-2xl text-stone-100">
              {/* Lighting / Time of Day Switcher */}
              <div>
                <div className="text-[11px] font-medium text-[#cbbba8] mb-2">
                  時段光影切換
                </div>
                <div className="grid grid-cols-3 gap-1.5 rounded-lg bg-[#100d0c] p-1 border border-white/10">
                  {TIME_MODES.map((mode) => {
                    const Icon = mode.icon;
                    const active = timeOfDay === mode.id;
                    return (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => onTimeOfDayChange(mode.id)}
                        className={`flex items-center justify-center gap-1.5 rounded-md px-2 py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                          active
                            ? 'bg-[#d98c98] text-[#1a1312]'
                            : 'text-[#d7cabd] hover:bg-white/5'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5 shrink-0" />
                        <span>{mode.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="my-3.5 h-px bg-white/10" />

              {/* Full-Salon Real-Time Missions */}
              {(() => {
                const done = new Set(missionProgress.completedActions);
                const m1Ok = done.has('reception') && done.has('styling') && done.has('color');
                const m2Ok = done.has('shampoo') && done.has('retail') && (done.has('vip') || done.has('prep'));
                const blocksCount = missionProgress.visitedBlocks.length;
                const timesCount = missionProgress.visitedTimeModes.length;
                const m3Ok = done.has('laundry') && blocksCount >= 8 && timesCount >= 3;
                const totalDone = [
                  done.has('reception'),
                  done.has('styling'),
                  done.has('color'),
                  done.has('shampoo'),
                  done.has('retail'),
                  done.has('vip') || done.has('prep'),
                  done.has('laundry'),
                  blocksCount >= 8,
                  timesCount >= 3,
                ].filter(Boolean).length;

                const missionGroups = [
                  {
                    title: '任務一 · 進店預約與剪染體驗',
                    done: m1Ok,
                    items: [
                      { label: '接待櫃檯報到或風格牆諮詢', ok: done.has('reception'), teleportId: 'entrance-reception' },
                      { label: '剪髮鏡台體驗層次修剪', ok: done.has('styling'), teleportId: 'styling' },
                      { label: '染燙吧台調配時尚髮色', ok: done.has('color'), teleportId: 'color' },
                    ],
                  },
                  {
                    title: '任務二 · 極致洗護與 VIP 鑑賞',
                    done: m2Ok,
                    items: [
                      { label: '躺式洗髮床與頭皮 SPA', ok: done.has('shampoo'), teleportId: 'shampoo' },
                      { label: '試用護髮油並挑選禮盒', ok: done.has('retail'), teleportId: 'retail' },
                      { label: '參觀 VIP 包廂或準備室', ok: done.has('vip') || done.has('prep'), teleportId: 'vip-prep' },
                    ],
                  },
                  {
                    title: '任務三 · 後場巡禮與全時段探索',
                    done: m3Ok,
                    items: [
                      { label: '區塊八補充乾淨熱毛巾捲', ok: done.has('laundry'), teleportId: 'laundry' },
                      { label: `走訪全店 8 大區塊 (${blocksCount}/8)`, ok: blocksCount >= 8, teleportId: '' },
                      { label: `體驗白天／黃昏／夜景 (${timesCount}/3)`, ok: timesCount >= 3, teleportId: '' },
                    ],
                  },
                ];

                return (
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-medium text-[#cbbba8] mb-2">
                      <span>全店實境美髮沙龍任務</span>
                      <span className="text-[#e49aa5] tabular-nums">{totalDone}/9</span>
                    </div>
                    <div className="space-y-2">
                      {missionGroups.map((group) => (
                        <div key={group.title} className="rounded-lg bg-[#211b18] p-2.5 border border-white/8">
                          <div className="flex items-center justify-between text-[11px] font-semibold text-[#f3e9dc] mb-1.5">
                            <span>{group.title}</span>
                            {group.done && <CheckCircle2 className="w-3.5 h-3.5 text-[#75b887]" />}
                          </div>
                          <div className="space-y-1">
                            {group.items.map((item) => (
                              <button
                                key={item.label}
                                type="button"
                                onClick={() => {
                                  const z = teleportZones.find((tz) => tz.id === item.teleportId);
                                  if (z) {
                                    onTeleport(z);
                                    setPanelOpen(false);
                                  }
                                }}
                                className={`w-full flex items-center gap-1.5 text-left text-[11px] rounded px-1 py-0.5 transition-colors ${
                                  item.teleportId ? 'hover:bg-white/5 cursor-pointer' : 'cursor-default'
                                } ${item.ok ? 'text-[#a3d4ae]' : 'text-[#cbbba8]'}`}
                              >
                                {item.ok ? (
                                  <CheckCircle2 className="w-3 h-3 text-[#75b887] shrink-0" />
                                ) : (
                                  <Circle className="w-3 h-3 text-[#8f7f70] shrink-0" />
                                )}
                                <span className="truncate">{item.label}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}

              <div className="my-3.5 h-px bg-white/10" />

              {/* 8-Zone Japanese Tour Hotspot Quick Guide */}
              <div>
                <div className="text-[11px] font-medium text-[#cbbba8] mb-2">
                  8 大區塊日語導覽標記點（點擊開啟會話卡）
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {TOUR_HOTSPOTS_LIST.map((spot) => (
                    <button
                      key={spot.code}
                      type="button"
                      onClick={() => {
                        const z = teleportZones.find((tz) => tz.id === spot.teleportId);
                        if (z) onTeleport(z);
                        onTriggerContextAction(spot.target);
                        setPanelOpen(false);
                      }}
                      className="rounded-lg bg-[#231d1a] hover:bg-[#2f2723] px-2.5 py-1.5 text-left border border-white/8 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-1 text-[10px] font-bold text-[#e49aa5] truncate">
                        <span>{spot.code}</span>
                        <span className="font-salon-serif text-[#f5ede3] truncate">{spot.jp}</span>
                      </div>
                      <div className="text-[10px] text-[#b4a495] truncate">{spot.zh}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="my-3.5 h-px bg-white/10" />

              {/* Zone Quick-Teleport */}
              <div>
                <div className="flex items-center justify-between text-[11px] font-medium text-[#cbbba8] mb-2">
                  <span>區域快速傳送</span>
                  <button
                    type="button"
                    onClick={onToggleDoor}
                    className="flex items-center gap-1 text-[#e6b3bb] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <DoorOpen className="w-3.5 h-3.5" />
                    <span>{doorOpen ? '關閉正門' : '開啟正門'}</span>
                  </button>
                </div>
                <div className="flex flex-col gap-1.5">
                  {teleportZones.map((zone) => (
                    <button
                      key={zone.id}
                      type="button"
                      onClick={() => {
                        onTeleport(zone);
                        setPanelOpen(false);
                      }}
                      className="flex items-center justify-between rounded-lg bg-[#231d1a] hover:bg-[#2f2723] px-3 py-2 text-left border border-white/8 transition-colors cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#f5ede3] truncate">
                          {zone.label}
                        </div>
                        <div className="text-[11px] text-[#b4a495] truncate">
                          {zone.sublabel}
                        </div>
                      </div>
                      <Compass className="w-3.5 h-3.5 text-[#d98c98] shrink-0 ml-2" />
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-3 pt-2.5 border-t border-white/10 text-[11px] text-[#a59688] leading-relaxed">
                桌面：WASD / 方向鍵移動，滑鼠拖曳旋轉視角。手機：左側搖桿移動，右側滑動轉向。
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Row: Virtual Joystick (Auto-Hidden when panelOpen) + Contextual Storefront/Interior Action */}
      <div className="relative flex items-end justify-between px-4 pb-5 sm:px-6 sm:pb-6">
        {!panelOpen && activeModal === null ? (
          <div
            ref={joyBaseRef}
            onPointerDown={(e) => {
              if (joyPointerId.current !== null) return;
              joyPointerId.current = e.pointerId;
              try {
                e.currentTarget.setPointerCapture(e.pointerId);
              } catch {
                // Ignore
              }
              updateJoystickFromEvent(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (joyPointerId.current !== e.pointerId) return;
              updateJoystickFromEvent(e.clientX, e.clientY);
            }}
            onPointerUp={(e) => {
              if (joyPointerId.current !== e.pointerId) return;
              try {
                e.currentTarget.releasePointerCapture(e.pointerId);
              } catch {
                // Ignore
              }
              resetJoystick();
            }}
            onPointerCancel={resetJoystick}
            aria-label="移動虛擬搖桿"
            className="pointer-events-auto relative h-26 w-26 sm:h-28 sm:w-28 rounded-full bg-[#181412]/72 border border-white/20 shadow-xl touch-none flex items-center justify-center"
          >
            <div className="absolute inset-3 rounded-full border border-white/10 pointer-events-none" />
            <div
              style={{
                transform: `translate3d(${knobOffset.x}px, ${knobOffset.y}px, 0)`,
              }}
              className="h-10 w-10 rounded-full bg-[#e49aa5]/90 border border-[#fff3f5]/60 shadow-md pointer-events-none"
            />
          </div>
        ) : (
          <div />
        )}

        {/* Contextual Action Button */}
        {nearInteractive !== null && activeModal === null && (
          <div className="pointer-events-auto absolute left-1/2 bottom-5 sm:bottom-6 -translate-x-1/2 max-w-[92vw]">
            {renderContextButton()}
          </div>
        )}

        <div className="hidden md:block text-[11px] text-[#e5dacb]/80 bg-[#181412]/75 px-3 py-1.5 rounded-lg border border-white/10 whitespace-nowrap">
          WASD 移動 · 拖曳轉向 · 點擊沙龍設施互動
        </div>
      </div>

      {/* MODAL 1: Block 1 Today's Styling & Head Spa Recommendation */}
      {activeModal === 'recommend' && (
        <div className="pointer-events-auto fixed inset-0 z-30 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-[#1a1614] border border-white/15 shadow-2xl overflow-hidden text-stone-100">
            <div className="flex items-start justify-between gap-4 bg-[#261f1c] px-5 py-4 border-b border-white/10">
              <div>
                <div className="font-salon-serif text-base sm:text-lg font-bold text-[#f9f1e7]">
                  本日のヘアスタイル＆ヘッドスパおすすめ
                </div>
                <div className="mt-0.5 text-xs text-[#cbb9a6]">
                  ヘアサロン・さくら · 今日造型與頭皮 SPA 推薦
                </div>
              </div>
              <button
                type="button"
                onClick={onCloseModal}
                aria-label="關閉視窗"
                className="rounded-lg p-1.5 text-[#cbb9a6] hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-5 py-4 space-y-3">
              {DAILY_PICKS.map((item) => (
                <div
                  key={item.code}
                  className="flex items-baseline justify-between gap-3 pb-2.5 border-b border-white/8 last:border-b-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-2">
                      <span className="text-xs font-semibold text-[#e49aa5] tabular-nums">
                        {item.code}.
                      </span>
                      <span className="font-salon-serif text-sm font-semibold text-[#f8f0e6]">
                        {item.jp}
                      </span>
                    </div>
                    <div className="mt-0.5 pl-6 text-xs text-[#bfb0a0]">
                      {item.zh}
                    </div>
                  </div>
                  <div className="text-sm font-semibold text-[#e5c299] tabular-nums shrink-0">
                    {item.price}
                  </div>
                </div>
              ))}
            </div>

            <div className="mx-5 mb-4 rounded-xl bg-[#120f0e] p-4 border border-white/10 space-y-3">
              <div className="text-[11px] font-medium text-[#e49aa5]">
                實用美髮沙龍日語會話（點擊朗讀 ja-JP）
              </div>

              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="font-salon-serif text-sm font-bold text-[#faf3ea]">
                    ヘアサロン・カット
                  </div>
                  <div className="text-xs text-[#bcae9f]">
                    へあさろん・かっと ／ 美髮沙龍・剪髮
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => speakJapanese('ヘアサロン、カット', 'vocab')}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    speakingId === 'vocab'
                      ? 'bg-[#d98c98] text-[#1a1312] border-[#d98c98]'
                      : 'bg-[#251f1c] text-[#f3e9dd] border-white/15 hover:bg-[#332a26]'
                  }`}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{speakingId === 'vocab' ? '朗讀中' : '朗讀單字'}</span>
                </button>
              </div>

              <div className="h-px bg-white/8" />

              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-salon-serif text-sm font-semibold text-[#faf3ea] leading-snug">
                    今日のカットとヘッドスパのおすすめを教えてください
                  </div>
                  <div className="mt-1 text-xs text-[#bcae9f]">
                    請告訴我今天剪髮和頭皮SPA的推薦項目
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    speakJapanese('今日のカットとヘッドスパのおすすめを教えてください', 'sentence')
                  }
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    speakingId === 'sentence'
                      ? 'bg-[#d98c98] text-[#1a1312] border-[#d98c98]'
                      : 'bg-[#251f1c] text-[#f3e9dd] border-white/15 hover:bg-[#332a26]'
                  }`}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{speakingId === 'sentence' ? '朗讀中' : '朗讀例句'}</span>
                </button>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 px-5 py-3.5 bg-[#221c19] border-t border-white/10">
              <button
                type="button"
                onClick={onCloseModal}
                className="rounded-lg px-4 py-2 text-xs font-medium text-[#d5c5b4] hover:bg-white/5 transition-colors cursor-pointer whitespace-nowrap"
              >
                留在街景外觀
              </button>
              <button
                type="button"
                onClick={onStepInsideSalon}
                className="flex items-center gap-1.5 rounded-lg bg-[#d98c98] hover:bg-[#e39ba6] px-4 py-2 text-xs font-semibold text-[#1a1312] transition-colors cursor-pointer whitespace-nowrap"
              >
                <DoorOpen className="w-3.5 h-3.5" />
                <span>走進沙龍參觀</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: Block 2 Reception Check-in & Digital Consultation Form */}
      {activeModal === 'reception' && (
        <div className="pointer-events-auto fixed inset-0 z-30 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-[#1a1614] border border-white/15 shadow-2xl overflow-hidden text-stone-100">
            <div className="flex items-start justify-between gap-4 bg-[#261f1c] px-5 py-4 border-b border-white/10">
              <div>
                <div className="font-salon-serif text-base sm:text-lg font-bold text-[#f9f1e7]">
                  受付カウンター · 預約報到與諮詢登記
                </div>
                <div className="mt-0.5 text-xs text-[#cbb9a6]">
                  14:00 剪髮與染髮預約 · 選擇指定設計師並完成報到
                </div>
              </div>
              <button
                type="button"
                onClick={onCloseModal}
                aria-label="關閉視窗"
                className="rounded-lg p-1.5 text-[#cbb9a6] hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-5 py-4 space-y-3.5">
              <div>
                <div className="text-xs font-medium text-[#cbb9a6] mb-2">
                  指定造型設計師（スタイリスト指名）
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {(['佐藤 (Sato)', '鈴木 (Suzuki)', '高橋 (Takahashi)'] as const).map((name) => (
                    <button
                      key={name}
                      type="button"
                      onClick={() => {
                        setSelectedStylist(name);
                        setCheckedIn(false);
                      }}
                      className={`rounded-lg px-2.5 py-2 text-xs font-medium border transition-colors cursor-pointer ${
                        selectedStylist === name
                          ? 'bg-[#d98c98] text-[#1a1312] border-[#d98c98]'
                          : 'bg-[#241d1a] text-[#e8ddd0] border-white/10 hover:bg-[#2f2622]'
                      }`}
                    >
                      {name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-xl bg-[#241d1a] px-4 py-3 border border-white/10 flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-[#f5ede3]">
                    {checkedIn ? '已完成 14:00 預約報到與諮詢表登記' : '今日預約時段：14:00 カット＆カラー'}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#baa999]">
                    負責設計師：{selectedStylist} · 請先至候位沙發享用迎賓花草茶
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setCheckedIn(true);
                    onRecordAction('reception');
                  }}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    checkedIn
                      ? 'bg-[#4f7259] text-white'
                      : 'bg-[#d98c98] hover:bg-[#e39ba6] text-[#1a1312]'
                  }`}
                >
                  {checkedIn ? '已報到 ✓' : '確認報到'}
                </button>
              </div>
            </div>

            <div className="mx-5 mb-4 rounded-xl bg-[#120f0e] p-4 border border-white/10 space-y-3">
              <div className="text-[11px] font-medium text-[#e49aa5]">
                實用預約報到日語會話（點擊朗讀 ja-JP）
              </div>

              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="font-salon-serif text-sm font-bold text-[#faf3ea]">
                    予約・カウンセリング
                  </div>
                  <div className="text-xs text-[#bcae9f]">
                    よやく・かうんせりんぐ ／ 預約・髮型諮詢
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => speakJapanese('予約、カウンセリング', 'vocab')}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    speakingId === 'vocab'
                      ? 'bg-[#d98c98] text-[#1a1312] border-[#d98c98]'
                      : 'bg-[#251f1c] text-[#f3e9dd] border-white/15 hover:bg-[#332a26]'
                  }`}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{speakingId === 'vocab' ? '朗讀中' : '朗讀單字'}</span>
                </button>
              </div>

              <div className="h-px bg-white/8" />

              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-salon-serif text-sm font-semibold text-[#faf3ea] leading-snug">
                    14時にカットとカラーの予約をした者です
                  </div>
                  <div className="mt-1 text-xs text-[#bcae9f]">
                    我是預約下午兩點剪髮和染髮的客人
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => speakJapanese('14時にカットとカラーの予約をした者です', 'sentence')}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    speakingId === 'sentence'
                      ? 'bg-[#d98c98] text-[#1a1312] border-[#d98c98]'
                      : 'bg-[#251f1c] text-[#f3e9dd] border-white/15 hover:bg-[#332a26]'
                  }`}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{speakingId === 'sentence' ? '朗讀中' : '朗讀例句'}</span>
                </button>
              </div>
            </div>

            <div className="flex items-center justify-end px-5 py-3.5 bg-[#221c19] border-t border-white/10">
              <button
                type="button"
                onClick={onCloseModal}
                className="rounded-lg bg-[#d98c98] hover:bg-[#e39ba6] px-4 py-2 text-xs font-semibold text-[#1a1312] transition-colors cursor-pointer whitespace-nowrap"
              >
                完成登記並繼續參觀
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: Block 2 Style Lookbook & Color Chart Consultation */}
      {activeModal === 'lookbook' && (
        <div className="pointer-events-auto fixed inset-0 z-30 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-[#1a1614] border border-white/15 shadow-2xl overflow-hidden text-stone-100">
            <div className="flex items-start justify-between gap-4 bg-[#261f1c] px-5 py-4 border-b border-white/10">
              <div>
                <div className="font-salon-serif text-base sm:text-lg font-bold text-[#f9f1e7]">
                  ヘアスタイル＆カラー相談ウォール
                </div>
                <div className="mt-0.5 text-xs text-[#cbb9a6]">
                  翻閱髮型型錄 · 挑選理想髮長與染髮髮束色卡
                </div>
              </div>
              <button
                type="button"
                onClick={onCloseModal}
                aria-label="關閉視窗"
                className="rounded-lg p-1.5 text-[#cbb9a6] hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-5 py-4 space-y-3.5">
              {/* Hair Style Selector */}
              <div>
                <div className="text-xs font-medium text-[#cbb9a6] mb-2">
                  選擇理想髮長與輪廓
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {STYLE_CATALOG.map((style) => {
                    const active = selectedStyleId === style.id;
                    return (
                      <button
                        key={style.id}
                        type="button"
                        onClick={() => setSelectedStyleId(style.id)}
                        className={`rounded-lg p-2.5 text-left border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#2c2320] border-[#d98c98] text-[#fbf3ea]'
                            : 'bg-[#221c19] border-white/10 text-[#cbbba8] hover:bg-[#2a221f]'
                        }`}
                      >
                        <div className="font-salon-serif text-xs font-bold truncate">{style.jp}</div>
                        <div className="mt-0.5 text-[11px] opacity-85 truncate">{style.zh}</div>
                      </button>
                    );
                  })}
                </div>
                <div className="mt-1.5 text-[11px] text-[#d5c5b4]">
                  建議：{STYLE_CATALOG.find((s) => s.id === selectedStyleId)?.desc}
                </div>
              </div>

              {/* Color Swatch Selector */}
              <div>
                <div className="text-xs font-medium text-[#cbb9a6] mb-2">
                  挑選染髮髮束色卡（カラーチャート）
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {COLOR_SWATCHES.map((swatch) => {
                    const active = selectedColorId === swatch.id;
                    return (
                      <button
                        key={swatch.id}
                        type="button"
                        onClick={() => setSelectedColorId(swatch.id)}
                        className={`flex items-center gap-2 rounded-lg px-2.5 py-2 text-left border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#2c2320] border-[#d98c98] text-[#fbf3ea]'
                            : 'bg-[#221c19] border-white/10 text-[#cbbba8] hover:bg-[#2a221f]'
                        }`}
                      >
                        <span
                          className="h-4 w-4 rounded-full border border-white/30 shrink-0"
                          style={{ backgroundColor: swatch.hex }}
                        />
                        <span className="text-[11px] font-medium truncate">{swatch.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="mx-5 mb-4 rounded-xl bg-[#120f0e] p-4 border border-white/10 space-y-3">
              <div className="text-[11px] font-medium text-[#e49aa5]">
                實用髮型與髮色諮詢日語會話（點擊朗讀 ja-JP）
              </div>

              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="font-salon-serif text-sm font-bold text-[#faf3ea]">
                    ヘアカタログ・ヘアカラー
                  </div>
                  <div className="text-xs text-[#bcae9f]">
                    へあかたろぐ・へあからー ／ 髮型型錄・染髮顏色
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => speakJapanese('ヘアカタログ、ヘアカラー', 'vocab')}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    speakingId === 'vocab'
                      ? 'bg-[#d98c98] text-[#1a1312] border-[#d98c98]'
                      : 'bg-[#251f1c] text-[#f3e9dd] border-white/15 hover:bg-[#332a26]'
                  }`}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{speakingId === 'vocab' ? '朗讀中' : '朗讀單字'}</span>
                </button>
              </div>

              <div className="h-px bg-white/8" />

              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-salon-serif text-sm font-semibold text-[#faf3ea] leading-snug">
                    肩くらいのレイヤーカットで、自然なブラウンにしたいです
                  </div>
                  <div className="mt-1 text-xs text-[#bcae9f]">
                    我想剪到肩膀左右的層次髮型，染成自然的棕色
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    speakJapanese('肩くらいのレイヤーカットで、自然なブラウンにしたいです', 'sentence')
                  }
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    speakingId === 'sentence'
                      ? 'bg-[#d98c98] text-[#1a1312] border-[#d98c98]'
                      : 'bg-[#251f1c] text-[#f3e9dd] border-white/15 hover:bg-[#332a26]'
                  }`}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{speakingId === 'sentence' ? '朗讀中' : '朗讀例句'}</span>
                </button>
              </div>
            </div>

            <div className="flex items-center justify-end px-5 py-3.5 bg-[#221c19] border-t border-white/10">
              <button
                type="button"
                onClick={() => {
                  onRecordAction('reception');
                  onCloseModal();
                }}
                className="rounded-lg bg-[#d98c98] hover:bg-[#e39ba6] px-4 py-2 text-xs font-semibold text-[#1a1312] transition-colors cursor-pointer whitespace-nowrap"
              >
                確認造型諮詢方向
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 4: Block 3 Haircut & Blow-Dry Styling Station Experience */}
      {activeModal === 'styling' && (
        <div className="pointer-events-auto fixed inset-0 z-30 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-[#1a1614] border border-white/15 shadow-2xl overflow-hidden text-stone-100">
            <div className="flex items-start justify-between gap-4 bg-[#261f1c] px-5 py-4 border-b border-white/10">
              <div>
                <div className="font-salon-serif text-base sm:text-lg font-bold text-[#f9f1e7]">
                  カット＆ブロー · 剪髮鏡台與吹整造型體驗
                </div>
                <div className="mt-0.5 text-xs text-[#cbb9a6]">
                  負責設計師：{selectedStylist} · 專業剪刀工具車與負離子吹整區
                </div>
              </div>
              <button
                type="button"
                onClick={onCloseModal}
                aria-label="關閉視窗"
                className="rounded-lg p-1.5 text-[#cbb9a6] hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-5 py-4 space-y-3.5">
              {/* Haircut Layering Preset */}
              <div>
                <div className="text-xs font-medium text-[#cbb9a6] mb-2">
                  層次修剪細節（前髪・毛先調整）
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {CUT_PRESETS.map((preset) => {
                    const active = selectedCutId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          setSelectedCutId(preset.id);
                          setStylingDone(false);
                        }}
                        className={`rounded-lg p-2.5 text-left border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#2c2320] border-[#d98c98] text-[#fbf3ea]'
                            : 'bg-[#221c19] border-white/10 text-[#cbbba8] hover:bg-[#2a221f]'
                        }`}
                      >
                        <div className="font-salon-serif text-xs font-bold truncate">{preset.jp}</div>
                        <div className="mt-0.5 text-[11px] opacity-85 line-clamp-2 leading-tight">{preset.zh}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Blow-Dry & Heat Styling Tool */}
              <div>
                <div className="text-xs font-medium text-[#cbb9a6] mb-2">
                  選擇吹風造型與電熱整髮設備
                </div>
                <div className="flex flex-col gap-1.5">
                  {BLOWDRY_TOOLS.map((tool) => {
                    const active = selectedToolId === tool.id;
                    return (
                      <button
                        key={tool.id}
                        type="button"
                        onClick={() => {
                          setSelectedToolId(tool.id);
                          setStylingDone(false);
                        }}
                        className={`flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-left border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#2c2320] border-[#d98c98] text-[#fbf3ea]'
                            : 'bg-[#221c19] border-white/10 text-[#cbbba8] hover:bg-[#2a221f]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold truncate">{tool.label}</div>
                          <div className="text-[11px] opacity-80 truncate">{tool.note}</div>
                        </div>
                        <Scissors className="w-3.5 h-3.5 text-[#e49aa5] shrink-0" />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-xl bg-[#241d1a] px-4 py-2.5 border border-white/10 flex items-center justify-between gap-3">
                <div className="text-xs text-[#e5d9cc]">
                  {stylingDone
                    ? '已完成層次修剪與吹整定型，照鏡確認後側輪廓！'
                    : '設計師已就位，點擊右側按鈕開始剪髮與吹整流程'}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setStylingDone(true);
                    onRecordAction('styling');
                  }}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    stylingDone
                      ? 'bg-[#4f7259] text-white'
                      : 'bg-[#d98c98] hover:bg-[#e39ba6] text-[#1a1312]'
                  }`}
                >
                  {stylingDone ? '吹整完成 ✓' : '開始修剪吹整'}
                </button>
              </div>
            </div>

            <div className="mx-5 mb-4 rounded-xl bg-[#120f0e] p-4 border border-white/10 space-y-3">
              <div className="text-[11px] font-medium text-[#e49aa5]">
                實用剪髮與吹整造型日語會話（點擊朗讀 ja-JP）
              </div>

              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="font-salon-serif text-sm font-bold text-[#faf3ea]">
                    カット・ブロー
                  </div>
                  <div className="text-xs text-[#bcae9f]">
                    かっと・ぶろー ／ 剪髮・吹整造型
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => speakJapanese('カット、ブロー', 'vocab')}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    speakingId === 'vocab'
                      ? 'bg-[#d98c98] text-[#1a1312] border-[#d98c98]'
                      : 'bg-[#251f1c] text-[#f3e9dd] border-white/15 hover:bg-[#332a26]'
                  }`}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{speakingId === 'vocab' ? '朗讀中' : '朗讀單字'}</span>
                </button>
              </div>

              <div className="h-px bg-white/8" />

              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-salon-serif text-sm font-semibold text-[#faf3ea] leading-snug">
                    前髪は目の上くらいにして、毛先を軽くすいてください
                  </div>
                  <div className="mt-1 text-xs text-[#bcae9f]">
                    瀏海請修剪到眼睛上方左右，髮尾請幫我打薄一點
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    speakJapanese('前髪は目の上くらいにして、毛先を軽くすいてください', 'sentence')
                  }
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    speakingId === 'sentence'
                      ? 'bg-[#d98c98] text-[#1a1312] border-[#d98c98]'
                      : 'bg-[#251f1c] text-[#f3e9dd] border-white/15 hover:bg-[#332a26]'
                  }`}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{speakingId === 'sentence' ? '朗讀中' : '朗讀例句'}</span>
                </button>
              </div>
            </div>

            <div className="flex items-center justify-end px-5 py-3.5 bg-[#221c19] border-t border-white/10">
              <button
                type="button"
                onClick={onCloseModal}
                className="rounded-lg bg-[#d98c98] hover:bg-[#e39ba6] px-4 py-2 text-xs font-semibold text-[#1a1312] transition-colors cursor-pointer whitespace-nowrap"
              >
                完成造型體驗並繼續參觀
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 5: Block 4 Reclining Shampoo Bed & Scalp Spa Care Experience */}
      {activeModal === 'shampoo' && (
        <div className="pointer-events-auto fixed inset-0 z-30 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-[#1a1614] border border-white/15 shadow-2xl overflow-hidden text-stone-100">
            <div className="flex items-start justify-between gap-4 bg-[#261f1c] px-5 py-4 border-b border-white/10">
              <div>
                <div className="font-salon-serif text-base sm:text-lg font-bold text-[#f9f1e7]">
                  シャンプーブース · 溫熱躺洗與頭皮 SPA 養護
                </div>
                <div className="mt-0.5 text-xs text-[#cbb9a6]">
                  全躺式洗髮床 · 奈米微霧蒸氣護髮 · 熱毛巾敷頸舒壓
                </div>
              </div>
              <button
                type="button"
                onClick={onCloseModal}
                aria-label="關閉視窗"
                className="rounded-lg p-1.5 text-[#cbb9a6] hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-5 py-4 space-y-3.5">
              {/* Water Temp + Botanical Oil */}
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-medium text-[#cbb9a6]">洗髮水溫調節（お湯加減）</span>
                <div className="flex items-center gap-1.5 rounded-lg bg-[#120f0e] p-1 border border-white/10">
                  {(['38°C', '40°C'] as const).map((temp) => (
                    <button
                      key={temp}
                      type="button"
                      onClick={() => setWaterTemp(temp)}
                      className={`rounded-md px-3 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        waterTemp === temp
                          ? 'bg-[#d98c98] text-[#1a1312]'
                          : 'text-[#d5c5b4] hover:bg-white/5'
                      }`}
                    >
                      {temp === '38°C' ? '微溫 38°C 舒緩' : '標準 40°C 潔淨'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs font-medium text-[#cbb9a6] mb-2">
                  選擇草本頭皮養護精油（ヘッドスパオイル）
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {SPA_OILS.map((oil) => {
                    const active = selectedOilId === oil.id;
                    return (
                      <button
                        key={oil.id}
                        type="button"
                        onClick={() => setSelectedOilId(oil.id)}
                        className={`rounded-lg p-2.5 text-left border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#2c2320] border-[#d98c98] text-[#fbf3ea]'
                            : 'bg-[#221c19] border-white/10 text-[#cbbba8] hover:bg-[#2a221f]'
                        }`}
                      >
                        <div className="font-salon-serif text-xs font-bold truncate">{oil.jp}</div>
                        <div className="mt-0.5 text-[11px] opacity-85 line-clamp-2 leading-tight">{oil.zh}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Interactive Wash -> Hot Towel -> Scalp Massage Ritual */}
              <div>
                <div className="text-xs font-medium text-[#cbb9a6] mb-2">
                  體驗療程步驟（點擊切換即時照護流程）
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {SPA_RITUAL_STEPS.map((step) => {
                    const active = spaPhase === step.id;
                    return (
                      <button
                        key={step.id}
                        type="button"
                        onClick={() => setSpaPhase(step.id)}
                        className={`rounded-lg px-2.5 py-2 text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-[#4f7259] border-[#78a083] text-white'
                            : 'bg-[#241d1a] border-white/10 text-[#dfd2c3] hover:bg-[#2f2622]'
                        }`}
                      >
                        {step.label}
                      </button>
                    );
                  })}
                </div>
                <div className="mt-2 rounded-xl bg-[#241d1a] px-3.5 py-2.5 border border-white/10 text-xs text-[#e5d9cc] leading-relaxed">
                  目前設定 {waterTemp} · {SPA_RITUAL_STEPS.find((s) => s.id === spaPhase)?.detail}
                </div>
              </div>
            </div>

            <div className="mx-5 mb-4 rounded-xl bg-[#120f0e] p-4 border border-white/10 space-y-3">
              <div className="text-[11px] font-medium text-[#e49aa5]">
                實用洗髮與頭皮護理日語會話（點擊朗讀 ja-JP）
              </div>

              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="font-salon-serif text-sm font-bold text-[#faf3ea]">
                    シャンプー・ヘッドスパ
                  </div>
                  <div className="text-xs text-[#bcae9f]">
                    しゃんぷー・へっどすぱ ／ 洗髮・頭皮SPA
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => speakJapanese('シャンプー、ヘッドスパ', 'vocab')}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    speakingId === 'vocab'
                      ? 'bg-[#d98c98] text-[#1a1312] border-[#d98c98]'
                      : 'bg-[#251f1c] text-[#f3e9dd] border-white/15 hover:bg-[#332a26]'
                  }`}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{speakingId === 'vocab' ? '朗讀中' : '朗讀單字'}</span>
                </button>
              </div>

              <div className="h-px bg-white/8" />

              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-salon-serif text-sm font-semibold text-[#faf3ea] leading-snug">
                    お湯加減はいかがですか。かゆいところはありませんか
                  </div>
                  <div className="mt-1 text-xs text-[#bcae9f]">
                    水溫還可以嗎？有沒有哪裡會癢需要加強的地方呢
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    speakJapanese('お湯加減はいかがですか。かゆいところはありませんか', 'sentence')
                  }
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    speakingId === 'sentence'
                      ? 'bg-[#d98c98] text-[#1a1312] border-[#d98c98]'
                      : 'bg-[#251f1c] text-[#f3e9dd] border-white/15 hover:bg-[#332a26]'
                  }`}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{speakingId === 'sentence' ? '朗讀中' : '朗讀例句'}</span>
                </button>
              </div>
            </div>

            <div className="flex items-center justify-end px-5 py-3.5 bg-[#221c19] border-t border-white/10">
              <button
                type="button"
                onClick={() => {
                  onRecordAction('shampoo');
                  onCloseModal();
                }}
                className="rounded-lg bg-[#d98c98] hover:bg-[#e39ba6] px-4 py-2 text-xs font-semibold text-[#1a1312] transition-colors cursor-pointer whitespace-nowrap"
              >
                起身並繼續參觀沙龍
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 6: Block 5 Color & Perm Mixing Bar & Infrared Heating Processor */}
      {activeModal === 'color' && (
        <div className="pointer-events-auto fixed inset-0 z-30 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-[#1a1614] border border-white/15 shadow-2xl overflow-hidden text-stone-100">
            <div className="flex items-start justify-between gap-4 bg-[#261f1c] px-5 py-4 border-b border-white/10">
              <div>
                <div className="font-salon-serif text-base sm:text-lg font-bold text-[#f9f1e7]">
                  カラー調合バー · 染膏配方調配與遠紅外線溫控
                </div>
                <div className="mt-0.5 text-xs text-[#cbb9a6]">
                  數位電子秤計量 · 雙氧乳調和 · 環形遠紅外線 55°C 護色加温
                </div>
              </div>
              <button
                type="button"
                onClick={onCloseModal}
                aria-label="關閉視窗"
                className="rounded-lg p-1.5 text-[#cbb9a6] hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-5 py-4 space-y-3.5">
              {/* Fashion Hair Color Swatch Selection */}
              <div>
                <div className="text-xs font-medium text-[#cbb9a6] mb-2">
                  挑選時尚髮色色卡（カラーチャート）
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {FASHION_COLORS.map((color) => {
                    const active = selectedMixColorId === color.id;
                    return (
                      <button
                        key={color.id}
                        type="button"
                        onClick={() => {
                          setSelectedMixColorId(color.id);
                          setColorStep('ready');
                        }}
                        className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-left border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#2c2320] border-[#d98c98] text-[#fbf3ea]'
                            : 'bg-[#221c19] border-white/10 text-[#cbbba8] hover:bg-[#2a221f]'
                        }`}
                      >
                        <span
                          className="h-5 w-5 rounded-full border border-white/30 shrink-0"
                          style={{ backgroundColor: color.hex }}
                        />
                        <div className="min-w-0">
                          <div className="font-salon-serif text-xs font-bold truncate">{color.jp}</div>
                          <div className="text-[11px] opacity-80 truncate">{color.zh}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Oxidant Strength */}
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-medium text-[#cbb9a6]">雙氧乳濃度調配（OXIDANT）</span>
                <div className="flex items-center gap-1.5 rounded-lg bg-[#120f0e] p-1 border border-white/10">
                  {(['3%', '6%'] as const).map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => {
                        setOxidantLevel(pct);
                        setColorStep('ready');
                      }}
                      className={`rounded-md px-3 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        oxidantLevel === pct
                          ? 'bg-[#d98c98] text-[#1a1312]'
                          : 'text-[#d5c5b4] hover:bg-white/5'
                      }`}
                    >
                      {pct === '3%' ? '3% 低刺激護色' : '6% 明亮提淺'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Electronic Scale & Infrared Processor Control */}
              <div className="rounded-xl bg-[#241d1a] px-4 py-3 border border-white/10 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#f5ede3] tabular-nums">
                    {colorStep === 'ready' &&
                      `電子秤配方：主劑 ${FASHION_COLORS.find((c) => c.id === selectedMixColorId)?.grams} + ${oxidantLevel} 雙氧乳`}
                    {colorStep === 'mixed' &&
                      `已完成電子秤 1:1 均勻調色！請啟動遠紅外線護色加熱`}
                    {colorStep === 'heating' &&
                      `遠紅外線環形加熱中（55°C · 倒數 15:00），提升髮色透明感`}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#baa999]">
                    {colorStep === 'heating'
                      ? 'ローラーボール遠紅外線均勻受熱，降低鹼劑停留受損'
                      : '技術師已備妥染碗與毛刷，點擊右側步驟執行調配與加温'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setColorStep((prev) => (prev === 'ready' ? 'mixed' : 'heating'));
                    onRecordAction('color');
                  }}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    colorStep === 'heating'
                      ? 'bg-[#4f7259] text-white'
                      : 'bg-[#d98c98] hover:bg-[#e39ba6] text-[#1a1312]'
                  }`}
                >
                  {colorStep === 'ready' && '電子秤計量調色'}
                  {colorStep === 'mixed' && '啟動遠紅外線加熱'}
                  {colorStep === 'heating' && '溫控加熱中 ✓'}
                </button>
              </div>
            </div>

            <div className="mx-5 mb-4 rounded-xl bg-[#120f0e] p-4 border border-white/10 space-y-3">
              <div className="text-[11px] font-medium text-[#e49aa5]">
                實用染髮與燙髮日語會話（點擊朗讀 ja-JP）
              </div>

              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="font-salon-serif text-sm font-bold text-[#faf3ea]">
                    ヘアカラー・パーマ
                  </div>
                  <div className="text-xs text-[#bcae9f]">
                    へあからー・ぱーま ／ 染髮・燙髮
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => speakJapanese('ヘアカラー、パーマ', 'vocab')}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    speakingId === 'vocab'
                      ? 'bg-[#d98c98] text-[#1a1312] border-[#d98c98]'
                      : 'bg-[#251f1c] text-[#f3e9dd] border-white/15 hover:bg-[#332a26]'
                  }`}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{speakingId === 'vocab' ? '朗讀中' : '朗讀單字'}</span>
                </button>
              </div>

              <div className="h-px bg-white/8" />

              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-salon-serif text-sm font-semibold text-[#faf3ea] leading-snug">
                    透明感のあるミルクティーベージュに染めて、ダメージを抑えます
                  </div>
                  <div className="mt-1 text-xs text-[#bcae9f]">
                    染成具透明感的奶茶米棕色，並降低髮質受損
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    speakJapanese(
                      '透明感のあるミルクティーベージュに染めて、ダメージを抑えます',
                      'sentence'
                    )
                  }
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    speakingId === 'sentence'
                      ? 'bg-[#d98c98] text-[#1a1312] border-[#d98c98]'
                      : 'bg-[#251f1c] text-[#f3e9dd] border-white/15 hover:bg-[#332a26]'
                  }`}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{speakingId === 'sentence' ? '朗讀中' : '朗讀例句'}</span>
                </button>
              </div>
            </div>

            <div className="flex items-center justify-end px-5 py-3.5 bg-[#221c19] border-t border-white/10">
              <button
                type="button"
                onClick={onCloseModal}
                className="rounded-lg bg-[#d98c98] hover:bg-[#e39ba6] px-4 py-2 text-xs font-semibold text-[#1a1312] transition-colors cursor-pointer whitespace-nowrap"
              >
                完成調色並繼續參觀
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 7: Block 6 Hair Care Retail Shelf, Gift Sets & Hair Oil Tester */}
      {activeModal === 'retail' && (
        <div className="pointer-events-auto fixed inset-0 z-30 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-[#1a1614] border border-white/15 shadow-2xl overflow-hidden text-stone-100">
            <div className="flex items-start justify-between gap-4 bg-[#261f1c] px-5 py-4 border-b border-white/10">
              <div>
                <div className="font-salon-serif text-base sm:text-lg font-bold text-[#f9f1e7]">
                  ヘアケア＆ギフトコーナー · 洗護禮盒與護髮油試用台
                </div>
                <div className="mt-0.5 text-xs text-[#cbb9a6]">
                  試用植萃護髮油 · 依髮質挑選沙龍專屬洗護緞帶禮盒
                </div>
              </div>
              <button
                type="button"
                onClick={onCloseModal}
                aria-label="關閉視窗"
                className="rounded-lg p-1.5 text-[#cbb9a6] hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-5 py-4 space-y-3.5">
              {/* Hair Oil Tester Fragrance Selection */}
              <div>
                <div className="text-xs font-medium text-[#cbb9a6] mb-2">
                  護髮油試用台香調選擇（テスターボトル）
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {TESTER_FRAGRANCES.map((frag) => {
                    const active = selectedFragranceId === frag.id;
                    return (
                      <button
                        key={frag.id}
                        type="button"
                        onClick={() => {
                          setSelectedFragranceId(frag.id);
                          setRetailStep('browse');
                        }}
                        className={`rounded-lg p-2.5 text-left border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#2c2320] border-[#d98c98] text-[#fbf3ea]'
                            : 'bg-[#221c19] border-white/10 text-[#cbbba8] hover:bg-[#2a221f]'
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          <span
                            className="h-3 w-3 rounded-full border border-white/30 shrink-0"
                            style={{ backgroundColor: frag.swatch }}
                          />
                          <div className="font-salon-serif text-xs font-bold truncate">{frag.jp}</div>
                        </div>
                        <div className="mt-1 text-[11px] opacity-85 line-clamp-2 leading-tight">{frag.zh}</div>
                      </button>
                    );
                  })}
                </div>
                <div className="mt-1.5 text-[11px] text-[#d5c5b4]">
                  顧問推薦：{TESTER_FRAGRANCES.find((f) => f.id === selectedFragranceId)?.note}
                </div>
              </div>

              {/* Gift Set Selection */}
              <div>
                <div className="text-xs font-medium text-[#cbb9a6] mb-2">
                  挑選洗護禮盒組合（ギフトセット）
                </div>
                <div className="flex flex-col gap-1.5">
                  {GIFT_SETS.map((gift) => {
                    const active = selectedGiftSetId === gift.id;
                    return (
                      <button
                        key={gift.id}
                        type="button"
                        onClick={() => {
                          setSelectedGiftSetId(gift.id);
                          setRetailStep('browse');
                        }}
                        className={`flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-left border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#2c2320] border-[#d98c98] text-[#fbf3ea]'
                            : 'bg-[#221c19] border-white/10 text-[#cbbba8] hover:bg-[#2a221f]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="font-salon-serif text-xs font-semibold truncate">{gift.jp}</div>
                          <div className="text-[11px] opacity-80 truncate">{gift.zh}</div>
                        </div>
                        <span className="text-xs font-semibold text-[#e5c299] tabular-nums shrink-0">
                          {gift.price}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Interactive Tester Mirror & Gift Wrap Action */}
              <div className="rounded-xl bg-[#241d1a] px-4 py-3 border border-white/10 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#f5ede3]">
                    {retailStep === 'browse' &&
                      `在試用台滴取 2 滴${TESTER_FRAGRANCES.find((f) => f.id === selectedFragranceId)?.jp}護髮油試用`}
                    {retailStep === 'tested' &&
                      `髮尾柔順不黏膩！確認選購 ${GIFT_SETS.find((g) => g.id === selectedGiftSetId)?.jp}`}
                    {retailStep === 'wrapped' &&
                      `已完成緞帶禮盒包裝與乾燥櫻花賀卡署名`}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#baa999]">
                    {retailStep === 'wrapped'
                      ? '贈禮提袋已備妥，可直接於接待櫃檯結帳帶回'
                      : '備有桌邊抗菌濕紙巾與圓形黃銅試妝鏡可確認髮絲光澤'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setRetailStep((prev) => (prev === 'browse' ? 'tested' : 'wrapped'));
                    onRecordAction('retail');
                  }}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    retailStep === 'wrapped'
                      ? 'bg-[#4f7259] text-white'
                      : 'bg-[#d98c98] hover:bg-[#e39ba6] text-[#1a1312]'
                  }`}
                >
                  {retailStep === 'browse' && '試用護髮油確認光澤'}
                  {retailStep === 'tested' && '選購包裝禮盒'}
                  {retailStep === 'wrapped' && '禮盒已包裝 ✓'}
                </button>
              </div>
            </div>

            <div className="mx-5 mb-4 rounded-xl bg-[#120f0e] p-4 border border-white/10 space-y-3">
              <div className="text-[11px] font-medium text-[#e49aa5]">
                實用髮品試用與選購禮盒日語會話（點擊朗讀 ja-JP）
              </div>

              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="font-salon-serif text-sm font-bold text-[#faf3ea]">
                    ヘアオイル・ギフトセット
                  </div>
                  <div className="text-xs text-[#bcae9f]">
                    へあおいる・ぎふとせっと ／ 護髮油・洗護禮盒
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => speakJapanese('ヘアオイル、ギフトセット', 'vocab')}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    speakingId === 'vocab'
                      ? 'bg-[#d98c98] text-[#1a1312] border-[#d98c98]'
                      : 'bg-[#251f1c] text-[#f3e9dd] border-white/15 hover:bg-[#332a26]'
                  }`}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{speakingId === 'vocab' ? '朗讀中' : '朗讀單字'}</span>
                </button>
              </div>

              <div className="h-px bg-white/8" />

              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-salon-serif text-sm font-semibold text-[#faf3ea] leading-snug">
                    乾燥しやすい髪に合うヘアオイルを試して、ギフト用も選びたいです
                  </div>
                  <div className="mt-1 text-xs text-[#bcae9f]">
                    我想試用適合容易乾燥髮質的護髮油，也想挑選送禮用的禮盒
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    speakJapanese(
                      '乾燥しやすい髪に合うヘアオイルを試して、ギフト用も選びたいです',
                      'sentence'
                    )
                  }
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    speakingId === 'sentence'
                      ? 'bg-[#d98c98] text-[#1a1312] border-[#d98c98]'
                      : 'bg-[#251f1c] text-[#f3e9dd] border-white/15 hover:bg-[#332a26]'
                  }`}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{speakingId === 'sentence' ? '朗讀中' : '朗讀例句'}</span>
                </button>
              </div>
            </div>

            <div className="flex items-center justify-end px-5 py-3.5 bg-[#221c19] border-t border-white/10">
              <button
                type="button"
                onClick={onCloseModal}
                className="rounded-lg bg-[#d98c98] hover:bg-[#e39ba6] px-4 py-2 text-xs font-semibold text-[#1a1312] transition-colors cursor-pointer whitespace-nowrap"
              >
                完成挑選並繼續參觀
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 8: Block 7 VIP Private Suite One-Stop Styling & Tea Service */}
      {activeModal === 'vip' && (
        <div className="pointer-events-auto fixed inset-0 z-30 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-[#1a1614] border border-white/15 shadow-2xl overflow-hidden text-stone-100">
            <div className="flex items-start justify-between gap-4 bg-[#261f1c] px-5 py-4 border-b border-white/10">
              <div>
                <div className="font-salon-serif text-base sm:text-lg font-bold text-[#f9f1e7]">
                  VIP PRIVATE SUITE · 獨立包廂一站式剪護服務
                </div>
                <div className="mt-0.5 text-xs text-[#cbb9a6]">
                  資深首席設計師專寵 · 包廂內建洗髮台 · 櫻花茶點休憩沙發
                </div>
              </div>
              <button
                type="button"
                onClick={onCloseModal}
                aria-label="關閉視窗"
                className="rounded-lg p-1.5 text-[#cbb9a6] hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-5 py-4 space-y-3.5">
              <div>
                <div className="text-xs font-medium text-[#cbb9a6] mb-2">
                  選擇 VIP 特別個室療程（無需移動一站完成洗剪護）
                </div>
                <div className="flex flex-col gap-1.5">
                  {VIP_COURSES.map((course) => {
                    const active = vipCourseId === course.id;
                    return (
                      <button
                        key={course.id}
                        type="button"
                        onClick={() => {
                          setVipCourseId(course.id);
                          setVipConfirmed(false);
                        }}
                        className={`flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-left border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#2c2320] border-[#d98c98] text-[#fbf3ea]'
                            : 'bg-[#221c19] border-white/10 text-[#cbbba8] hover:bg-[#2a221f]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="font-salon-serif text-xs font-semibold truncate">{course.jp}</div>
                          <div className="text-[11px] opacity-80 truncate">{course.zh}</div>
                        </div>
                        <span className="text-xs font-semibold text-[#e5c299] tabular-nums shrink-0">
                          {course.price}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-medium text-[#cbb9a6]">貴賓休憩茶點（ウェルカムスイーツ）</span>
                <div className="flex items-center gap-1.5 rounded-lg bg-[#120f0e] p-1 border border-white/10">
                  {VIP_REFRESHMENTS.map((tea) => (
                    <button
                      key={tea.id}
                      type="button"
                      onClick={() => {
                        setVipTeaId(tea.id);
                        setVipConfirmed(false);
                      }}
                      className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        vipTeaId === tea.id
                          ? 'bg-[#d98c98] text-[#1a1312]'
                          : 'text-[#d5c5b4] hover:bg-white/5'
                      }`}
                    >
                      {tea.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-xl bg-[#241d1a] px-4 py-3 border border-white/10 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#f5ede3]">
                    {vipConfirmed
                      ? '已為您保留 VIP 獨立包廂與專屬和菓子茶點！'
                      : '資深首席設計師已備妥負離子吹風機與包廂專用洗髮台'}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#baa999]">
                    茶點組合：{VIP_REFRESHMENTS.find((t) => t.id === vipTeaId)?.label}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setVipConfirmed(true);
                    onRecordAction('vip');
                  }}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    vipConfirmed
                      ? 'bg-[#4f7259] text-white'
                      : 'bg-[#d98c98] hover:bg-[#e39ba6] text-[#1a1312]'
                  }`}
                >
                  {vipConfirmed ? '已預約包廂 ✓' : '確認體驗包廂'}
                </button>
              </div>
            </div>

            <div className="mx-5 mb-4 rounded-xl bg-[#120f0e] p-4 border border-white/10 space-y-3">
              <div className="text-[11px] font-medium text-[#e49aa5]">
                實用 VIP 包廂預約日語會話（點擊朗讀 ja-JP）
              </div>

              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="font-salon-serif text-sm font-bold text-[#faf3ea]">
                    個室・ヘッドスパコース
                  </div>
                  <div className="text-xs text-[#bcae9f]">
                    こしつ・へっどすぱこーす ／ 獨立包廂・頭皮SPA套餐
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => speakJapanese('個室、ヘッドスパコース', 'vocab')}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    speakingId === 'vocab'
                      ? 'bg-[#d98c98] text-[#1a1312] border-[#d98c98]'
                      : 'bg-[#251f1c] text-[#f3e9dd] border-white/15 hover:bg-[#332a26]'
                  }`}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{speakingId === 'vocab' ? '朗讀中' : '朗讀單字'}</span>
                </button>
              </div>

              <div className="h-px bg-white/8" />

              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-salon-serif text-sm font-semibold text-[#faf3ea] leading-snug">
                    周りを気にせずリラックスできるVIP個室で、カットとトリートメントをお願いします
                  </div>
                  <div className="mt-1 text-xs text-[#bcae9f]">
                    我想在不用在意旁人目光、能徹底放鬆的VIP獨立包廂裡做剪髮和護髮
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    speakJapanese(
                      '周りを気にせずリラックスできるVIP個室で、カットとトリートメントをお願いします',
                      'sentence'
                    )
                  }
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    speakingId === 'sentence'
                      ? 'bg-[#d98c98] text-[#1a1312] border-[#d98c98]'
                      : 'bg-[#251f1c] text-[#f3e9dd] border-white/15 hover:bg-[#332a26]'
                  }`}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{speakingId === 'sentence' ? '朗讀中' : '朗讀例句'}</span>
                </button>
              </div>
            </div>

            <div className="flex items-center justify-end px-5 py-3.5 bg-[#221c19] border-t border-white/10">
              <button
                type="button"
                onClick={onCloseModal}
                className="rounded-lg bg-[#d98c98] hover:bg-[#e39ba6] px-4 py-2 text-xs font-semibold text-[#1a1312] transition-colors cursor-pointer whitespace-nowrap"
              >
                放鬆享用並繼續參觀
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 9: Block 7 Stylist Prep Room Design Notes & Supply Prep */}
      {activeModal === 'prep' && (
        <div className="pointer-events-auto fixed inset-0 z-30 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-[#1a1614] border border-white/15 shadow-2xl overflow-hidden text-stone-100">
            <div className="flex items-start justify-between gap-4 bg-[#261f1c] px-5 py-4 border-b border-white/10">
              <div>
                <div className="font-salon-serif text-base sm:text-lg font-bold text-[#f9f1e7]">
                  スタッフルーム・準備室 · 造型師筆記與備品整裝
                </div>
                <div className="mt-0.5 text-xs text-[#cbb9a6]">
                  技術研習工作桌 · 假人頭模型演練 · 員工置物櫃與吹風備品架
                </div>
              </div>
              <button
                type="button"
                onClick={onCloseModal}
                aria-label="關閉視窗"
                className="rounded-lg p-1.5 text-[#cbb9a6] hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-5 py-4 space-y-3.5">
              <div>
                <div className="text-xs font-medium text-[#cbb9a6] mb-2">
                  翻閱造型設計筆記手稿（デザインノート）
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {PREP_NOTES.map((note) => {
                    const active = selectedNoteId === note.id;
                    return (
                      <button
                        key={note.id}
                        type="button"
                        onClick={() => setSelectedNoteId(note.id)}
                        className={`rounded-lg p-2.5 text-left border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#2c2320] border-[#d98c98] text-[#fbf3ea]'
                            : 'bg-[#221c19] border-white/10 text-[#cbbba8] hover:bg-[#2a221f]'
                        }`}
                      >
                        <div className="font-salon-serif text-xs font-bold truncate">{note.jp}</div>
                        <div className="mt-0.5 text-[11px] opacity-85 line-clamp-2 leading-tight">{note.zh}</div>
                      </button>
                    );
                  })}
                </div>
                <div className="mt-1.5 text-[11px] text-[#d5c5b4]">
                  筆記內容：{PREP_NOTES.find((n) => n.id === selectedNoteId)?.detail}
                </div>
              </div>

              <div className="rounded-xl bg-[#241d1a] px-4 py-3 border border-white/10 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#f5ede3]">
                    {prepReady
                      ? '已完成吹風機掛架、乾淨毛巾與假人頭台整理！'
                      : '準備區待整備：補充折疊毛巾、分區夾與檢查吹風機'}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#baa999]">
                    01 佐藤 · 02 鈴木 · 03 高橋置物櫃與飲水機備品皆就緒
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPrepReady(true);
                    onRecordAction('prep');
                  }}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    prepReady
                      ? 'bg-[#4f7259] text-white'
                      : 'bg-[#d98c98] hover:bg-[#e39ba6] text-[#1a1312]'
                  }`}
                >
                  {prepReady ? '備品整備完成 ✓' : '整理美髮備品'}
                </button>
              </div>
            </div>

            <div className="mx-5 mb-4 rounded-xl bg-[#120f0e] p-4 border border-white/10 space-y-3">
              <div className="text-[11px] font-medium text-[#e49aa5]">
                實用沙龍團隊交流日語會話（點擊朗讀 ja-JP）
              </div>

              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="font-salon-serif text-sm font-bold text-[#faf3ea]">
                    スタイリスト・準備室
                  </div>
                  <div className="text-xs text-[#bcae9f]">
                    すたいりすと・じゅんびしつ ／ 美髮設計師・準備室
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => speakJapanese('スタイリスト、準備室', 'vocab')}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    speakingId === 'vocab'
                      ? 'bg-[#d98c98] text-[#1a1312] border-[#d98c98]'
                      : 'bg-[#251f1c] text-[#f3e9dd] border-white/15 hover:bg-[#332a26]'
                  }`}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{speakingId === 'vocab' ? '朗讀中' : '朗讀單字'}</span>
                </button>
              </div>

              <div className="h-px bg-white/8" />

              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-salon-serif text-sm font-semibold text-[#faf3ea] leading-snug">
                    お客様のご希望に合わせて、カットのデザインノートを確認します
                  </div>
                  <div className="mt-1 text-xs text-[#bcae9f]">
                    配合客人的需求，確認剪髮設計筆記
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    speakJapanese(
                      'お客様のご希望に合わせて、カットのデザインノートを確認します',
                      'sentence'
                    )
                  }
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    speakingId === 'sentence'
                      ? 'bg-[#d98c98] text-[#1a1312] border-[#d98c98]'
                      : 'bg-[#251f1c] text-[#f3e9dd] border-white/15 hover:bg-[#332a26]'
                  }`}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{speakingId === 'sentence' ? '朗讀中' : '朗讀例句'}</span>
                </button>
              </div>
            </div>

            <div className="flex items-center justify-end px-5 py-3.5 bg-[#221c19] border-t border-white/10">
              <button
                type="button"
                onClick={onCloseModal}
                className="rounded-lg bg-[#d98c98] hover:bg-[#e39ba6] px-4 py-2 text-xs font-semibold text-[#1a1312] transition-colors cursor-pointer whitespace-nowrap"
              >
                確認筆記並繼續參觀
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 10: Block 8 Customer Restroom & Back Towel Laundry Restock */}
      {activeModal === 'laundry' && (
        <div className="pointer-events-auto fixed inset-0 z-30 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-[#1a1614] border border-white/15 shadow-2xl overflow-hidden text-stone-100">
            <div className="flex items-start justify-between gap-4 bg-[#261f1c] px-5 py-4 border-b border-white/10">
              <div>
                <div className="font-salon-serif text-base sm:text-lg font-bold text-[#f9f1e7]">
                  お手洗い＆タオルランドリー室 · 清潔備品與熱毛巾整備
                </div>
                <div className="mt-0.5 text-xs text-[#cbb9a6]">
                  洗手間香氛感應備品 · 60°C 殺菌洗烘機 · 沙龍純棉熱毛巾捲補充
                </div>
              </div>
              <button
                type="button"
                onClick={onCloseModal}
                aria-label="關閉視窗"
                className="rounded-lg p-1.5 text-[#cbb9a6] hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-5 py-4 space-y-3.5">
              <div>
                <div className="text-xs font-medium text-[#cbb9a6] mb-2">
                  挑選要折疊補充的純棉沙龍毛巾批號（コットンタオル）
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {TOWEL_BATCHES.map((batch) => {
                    const active = selectedTowelBatchId === batch.id;
                    return (
                      <button
                        key={batch.id}
                        type="button"
                        onClick={() => {
                          setSelectedTowelBatchId(batch.id);
                          setLaundryDone(false);
                        }}
                        className={`rounded-lg p-2.5 text-left border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#2c2320] border-[#d98c98] text-[#fbf3ea]'
                            : 'bg-[#221c19] border-white/10 text-[#cbbba8] hover:bg-[#2a221f]'
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          <span
                            className="h-3 w-3 rounded-full border border-white/30 shrink-0"
                            style={{ backgroundColor: batch.swatch }}
                          />
                          <div className="font-salon-serif text-xs font-bold truncate">{batch.jp}</div>
                        </div>
                        <div className="mt-1 text-[11px] opacity-85 line-clamp-2 leading-tight">{batch.zh}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-xl bg-[#241d1a] px-4 py-3 border border-white/10 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#f5ede3]">
                    {laundryDone
                      ? '已將殺菌烘乾的熱毛巾捲補充至洗髮台與 VIP 包廂！'
                      : '待處理：將滾筒烘乾的乾淨毛巾捲折疊上架並確認洗手間洗手乳'}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#baa999]">
                    選定批號：{TOWEL_BATCHES.find((b) => b.id === selectedTowelBatchId)?.jp} · 抗菌洗劑與柔衣精充足
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setLaundryDone(true);
                    onRecordAction('laundry');
                  }}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    laundryDone
                      ? 'bg-[#4f7259] text-white'
                      : 'bg-[#d98c98] hover:bg-[#e39ba6] text-[#1a1312]'
                  }`}
                >
                  {laundryDone ? '熱毛巾補充完成 ✓' : '補充熱毛巾捲'}
                </button>
              </div>
            </div>

            <div className="mx-5 mb-4 rounded-xl bg-[#120f0e] p-4 border border-white/10 space-y-3">
              <div className="text-[11px] font-medium text-[#e49aa5]">
                實用後場與洗滌整備日語會話（點擊朗讀 ja-JP）
              </div>

              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="font-salon-serif text-sm font-bold text-[#faf3ea]">
                    タオル・洗濯乾燥機
                  </div>
                  <div className="text-xs text-[#bcae9f]">
                    たおる・せんたくかんそうき ／ 毛巾・洗烘衣機
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => speakJapanese('タオル、洗濯乾燥機', 'vocab')}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    speakingId === 'vocab'
                      ? 'bg-[#d98c98] text-[#1a1312] border-[#d98c98]'
                      : 'bg-[#251f1c] text-[#f3e9dd] border-white/15 hover:bg-[#332a26]'
                  }`}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{speakingId === 'vocab' ? '朗讀中' : '朗讀單字'}</span>
                </button>
              </div>

              <div className="h-px bg-white/8" />

              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-salon-serif text-sm font-semibold text-[#faf3ea] leading-snug">
                    清潔なタオルを補充して、シャンプー台の準備を整えました
                  </div>
                  <div className="mt-1 text-xs text-[#bcae9f]">
                    已補充乾淨的毛巾，並把洗髮台的備品整理好了
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    speakJapanese(
                      '清潔なタオルを補充して、シャンプー台の準備を整えました',
                      'sentence'
                    )
                  }
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    speakingId === 'sentence'
                      ? 'bg-[#d98c98] text-[#1a1312] border-[#d98c98]'
                      : 'bg-[#251f1c] text-[#f3e9dd] border-white/15 hover:bg-[#332a26]'
                  }`}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{speakingId === 'sentence' ? '朗讀中' : '朗讀例句'}</span>
                </button>
              </div>
            </div>

            <div className="flex items-center justify-end px-5 py-3.5 bg-[#221c19] border-t border-white/10">
              <button
                type="button"
                onClick={() => {
                  onRecordAction('laundry');
                  onCloseModal();
                }}
                className="rounded-lg bg-[#d98c98] hover:bg-[#e39ba6] px-4 py-2 text-xs font-semibold text-[#1a1312] transition-colors cursor-pointer whitespace-nowrap"
              >
                完成整理並繼續參觀
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
