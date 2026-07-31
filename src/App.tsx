import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Play, Square, Shield, Swords, Layers, BarChart3, Terminal, Cpu, CheckCircle2,
  Copy, Target, Plus, Trash2, RotateCcw, Save, Edit3, CopyPlus, ArrowUp, ArrowDown,
  Zap, Crosshair, Sparkles, Clock, Repeat, Check, X, Sliders, Undo2, Redo2, Move, AlertCircle, Tag, Folder
} from 'lucide-react';

interface UnitOption {
  id: string;
  name: string;
  type: 'troop' | 'hero' | 'siege' | 'spell' | 'totem';
  icon: string;
  badgeBg: string;
}

const UNIT_CATALOG: UnitOption[] = [
  // Troops
  { id: 'dragon', name: 'Dragon', type: 'troop', icon: '🐉', badgeBg: 'bg-blue-600' },
  { id: 'baby_dragon', name: 'Baby Dragon', type: 'troop', icon: '🐲', badgeBg: 'bg-blue-500' },
  { id: 'apprentice', name: 'Apprentice Warden', type: 'troop', icon: '🧙‍♂️', badgeBg: 'bg-sky-600' },

  // Heroes
  { id: 'king', name: 'Barbarian King', type: 'hero', icon: '👑', badgeBg: 'bg-amber-600' },
  { id: 'queen', name: 'Archer Queen', type: 'hero', icon: '👸', badgeBg: 'bg-pink-600' },
  { id: 'warden', name: 'Grand Warden', type: 'hero', icon: '🧙‍♀️', badgeBg: 'bg-purple-600' },
  { id: 'royal_champion', name: 'Royal Champion', type: 'hero', icon: '🛡️', badgeBg: 'bg-red-600' },
  { id: 'minion_prince', name: 'Minion Prince', type: 'hero', icon: '👿', badgeBg: 'bg-indigo-600' },
  { id: 'duke', name: 'Grand Duke', type: 'hero', icon: '🏰', badgeBg: 'bg-yellow-600' },

  // Siege Machines
  { id: 'leu', name: 'Siege Machine (Lều)', type: 'siege', icon: '🎪', badgeBg: 'bg-orange-600' },

  // Spells
  { id: 'rage', name: 'Rage Spell', type: 'spell', icon: '🧪', badgeBg: 'bg-fuchsia-600' },
  { id: 'freeze', name: 'Freeze Spell', type: 'spell', icon: '❄️', badgeBg: 'bg-cyan-600' },
  { id: 'healing', name: 'Healing Spell', type: 'spell', icon: '💚', badgeBg: 'bg-emerald-600' },
  { id: 'lightning', name: 'Lightning Spell', type: 'spell', icon: '⚡', badgeBg: 'bg-yellow-500' },
  { id: 'overgrowth', name: 'Overgrowth Spell', type: 'spell', icon: '🌿', badgeBg: 'bg-green-600' },
  { id: 'poison', name: 'Poison Spell', type: 'spell', icon: '☠️', badgeBg: 'bg-gray-600' },
  { id: 'jump', name: 'Jump Spell', type: 'spell', icon: '🦘', badgeBg: 'bg-teal-600' },
  { id: 'skeleton', name: 'Skeleton Spell', type: 'spell', icon: '💀', badgeBg: 'bg-zinc-600' },

  // Totems & Equipment
  { id: 'totem', name: 'Hero Totem', type: 'totem', icon: '🗿', badgeBg: 'bg-emerald-700' },
  { id: 'equipment', name: 'Hero Equipment / Ability', type: 'totem', icon: '⚔️', badgeBg: 'bg-amber-700' },
];

export interface DeployAction {
  id: string;
  unit_id: string;
  unit_name: string;
  unit_type: 'troop' | 'hero' | 'siege' | 'spell' | 'totem';
  x: number;
  y: number;
  delay: number;
  repeat_count: number;
  enabled: boolean;
  tag?: string;
}

const PRESET_TAGS = [
  "Main Army",
  "Funnel Left",
  "Funnel Right",
  "Heroes",
  "Spells",
  "Siege",
  "Cleanup",
  "Phase 1",
  "Phase 2",
  "Phase 3"
];

const TAG_COLOR_MAP: Record<string, { bg: string; text: string; ring: string }> = {
  "Funnel Left": { bg: "bg-blue-600", text: "text-blue-400", ring: "ring-blue-500" },
  "Funnel Right": { bg: "bg-cyan-600", text: "text-cyan-400", ring: "ring-cyan-500" },
  "Main Army": { bg: "bg-emerald-600", text: "text-emerald-400", ring: "ring-emerald-500" },
  "Heroes": { bg: "bg-amber-600", text: "text-amber-400", ring: "ring-amber-500" },
  "Spells": { bg: "bg-purple-600", text: "text-purple-400", ring: "ring-purple-500" },
  "Siege": { bg: "bg-red-600", text: "text-red-400", ring: "ring-red-500" },
  "Cleanup": { bg: "bg-gray-600", text: "text-gray-400", ring: "ring-gray-500" },
  "Phase 1": { bg: "bg-pink-600", text: "text-pink-400", ring: "ring-pink-500" },
  "Phase 2": { bg: "bg-sky-600", text: "text-sky-400", ring: "ring-sky-500" },
  "Phase 3": { bg: "bg-violet-600", text: "text-violet-400", ring: "ring-violet-500" }
};

const DEFAULT_TAG_COLOR = { bg: "bg-emerald-600", text: "text-emerald-400", ring: "ring-emerald-500" };

export default function App() {
  const [activeTab, setActiveTab] = useState<'deploy' | 'battle' | 'wall' | 'stats'>('deploy');
  const [botRunning, setBotRunning] = useState(false);
  const [attackCount, setAttackCount] = useState(0);
  const [wallGoldCount, setWallGoldCount] = useState(0);
  const [wallElixirCount, setWallElixirCount] = useState(0);
  const [copiedCmd, setCopiedCmd] = useState(false);

  // Live Deploy Actions State
  const [deployActions, setDeployActions] = useState<DeployAction[]>([
    { id: 'act_1', unit_id: 'dragon', unit_name: 'Dragon', unit_type: 'troop', x: 232, y: 327, delay: 0.5, repeat_count: 8, enabled: true, tag: 'Funnel Left' },
    { id: 'act_2', unit_id: 'dragon', unit_name: 'Dragon', unit_type: 'troop', x: 450, y: 350, delay: 0.5, repeat_count: 4, enabled: true, tag: 'Funnel Right' },
    { id: 'act_3', unit_id: 'leu', unit_name: 'Siege Machine (Lều)', unit_type: 'siege', x: 1440, y: 280, delay: 0.3, repeat_count: 1, enabled: true, tag: 'Siege' },
    { id: 'act_4', unit_id: 'king', unit_name: 'Barbarian King', unit_type: 'hero', x: 1440, y: 280, delay: 0.2, repeat_count: 1, enabled: true, tag: 'Heroes' },
    { id: 'act_5', unit_id: 'queen', unit_name: 'Archer Queen', unit_type: 'hero', x: 227, y: 315, delay: 0.2, repeat_count: 1, enabled: true, tag: 'Heroes' },
    { id: 'act_6', unit_id: 'warden', unit_name: 'Grand Warden', unit_type: 'hero', x: 227, y: 315, delay: 0.2, repeat_count: 1, enabled: true, tag: 'Heroes' },
    { id: 'act_7', unit_id: 'rage', unit_name: 'Rage Spell', unit_type: 'spell', x: 620, y: 420, delay: 1.0, repeat_count: 1, enabled: true, tag: 'Spells' },
  ]);

  // Action Editor State
  const [selectedUnitId, setSelectedUnitId] = useState<string>('dragon');
  const [actionX, setActionX] = useState<number>(800);
  const [actionY, setActionY] = useState<number>(450);
  const [actionRepeat, setActionRepeat] = useState<number>(1);
  const [actionDelay, setActionDelay] = useState<number>(0.5);
  const [actionTag, setActionTag] = useState<string>('Main Army');
  const [editingActionId, setEditingActionId] = useState<string | null>(null);

  // Interactive Drag & Move Position state
  const [isMovePositionMode, setIsMovePositionMode] = useState<boolean>(false);
  const [activeTagFilter, setActiveTagFilter] = useState<string>('All Tags');
  const [isGroupedView, setIsGroupedView] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [draggingActionId, setDraggingActionId] = useState<string | null>(null);
  const [dragCurrentCoords, setDragCurrentCoords] = useState<{ x: number; y: number } | null>(null);
  const [isShiftPressed, setIsShiftPressed] = useState<boolean>(false);
  const [statusMsg, setStatusMsg] = useState<string>('');

  // History State
  const [history, setHistory] = useState<DeployAction[][]>([deployActions]);
  const [historyIndex, setHistoryIndex] = useState<number>(0);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState<boolean>(false);

  const imageRef = useRef<HTMLDivElement>(null);

  // General Battle Config States
  const [attackSide, setAttackSide] = useState<'Top' | 'Bottom' | 'Left' | 'Right' | 'Random'>('Random');
  const [deployDelay, setDeployDelay] = useState<number>(5);
  const [returnHomeDelay, setReturnHomeDelay] = useState<number>(5);
  const [lootEnable, setLootEnable] = useState<boolean>(true);
  const [minGold, setMinGold] = useState<number>(200000);
  const [minElixir, setMinElixir] = useState<number>(200000);
  const [lootMode, setLootMode] = useState<'AND' | 'OR'>('AND');

  // Wall Config States
  const [wallEnable, setWallEnable] = useState<boolean>(true);
  const [wallResource, setWallResource] = useState<'Gold' | 'Elixir' | 'Auto'>('Auto');
  const [wallCount, setWallCount] = useState<number>(4);

  // Log Messages
  const [logs, setLogs] = useState<string[]>([
    "[SYSTEM] PySide6 Live Deploy System Initialized.",
    "[CONFIG] Single deployment architecture loaded: Live Deploy actions list only."
  ]);

  // History Management
  const pushHistory = useCallback((newActions: DeployAction[]) => {
    setHistory(prev => {
      const sliced = prev.slice(0, historyIndex + 1);
      return [...sliced, newActions];
    });
    setHistoryIndex(prev => prev + 1);
    setHasUnsavedChanges(true);
  }, [historyIndex]);

  const handleUndo = () => {
    if (historyIndex > 0) {
      const prev = historyIndex - 1;
      setHistoryIndex(prev);
      setDeployActions(history[prev]);
      setHasUnsavedChanges(true);
      setStatusMsg(`↩️ Undo step ${prev + 1}/${history.length}`);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const next = historyIndex + 1;
      setHistoryIndex(next);
      setDeployActions(history[next]);
      setHasUnsavedChanges(true);
      setStatusMsg(`↪️ Redo step ${next + 1}/${history.length}`);
    }
  };

  // Keyboard shortcut for Undo/Redo & Shift key for snapping
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Shift') setIsShiftPressed(true);
      if (e.ctrlKey && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        handleUndo();
      }
      if (e.ctrlKey && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'Shift') setIsShiftPressed(false);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [historyIndex, history]);

  // Save Config
  const handleSaveConfig = () => {
    setHasUnsavedChanges(false);
    setLogs(prev => [
      ...prev,
      `[CONFIG] Saved configuration to config.json!`,
      `[CONFIG] Live Deploy Actions: ${deployActions.length} sequence actions.`
    ]);
    setStatusMsg(`✅ Configuration successfully saved to config.json!`);
  };

  // Profile Management State
  const [profiles, setProfiles] = useState<string[]>([
    "Default", "Farm Dragon", "War Dragon", "Legend", "Clan Games"
  ]);
  const [activeProfile, setActiveProfile] = useState<string>("Clan Games");

  const handleSelectProfile = (profName: string) => {
    setActiveProfile(profName);
    setHasUnsavedChanges(false);
    setLogs(prev => [
      ...prev,
      `[CONFIG] Loaded profile '${profName}' | Live Deploy Actions: ${deployActions.length}`
    ]);
    setStatusMsg(`[CONFIG] Loaded profile '${profName}'`);
  };

  const handleCreateProfile = () => {
    const name = prompt("Nhập tên Profile mới:", "New Profile");
    if (!name || !name.trim()) return;
    const clean = name.trim();
    if (profiles.includes(clean)) {
      alert(`Profile '${clean}' đã tồn tại!`);
      return;
    }
    setProfiles(prev => [...prev, clean]);
    setActiveProfile(clean);
    setHasUnsavedChanges(false);
    setLogs(prev => [...prev, `[CONFIG] Created new profile '${clean}'`]);
    setStatusMsg(`Đã tạo profile mới: '${clean}'`);
  };

  // Bot start execution simulator
  const handleStart = () => {
    if (botRunning) return;
    setBotRunning(true);

    const activeActions = deployActions.filter(a => a.enabled);
    if (activeActions.length === 0) {
      setLogs(prev => [
        ...prev,
        `[BOT START] Active Profile: '${activeProfile}' | Mode: LIVE DEPLOY`,
        `[WARN] No active deployment actions configured in sequence list.`
      ]);
      setTimeout(() => setBotRunning(false), 1000);
      return;
    }

    setLogs(prev => [
      ...prev,
      `[BOT START] Active Profile: '${activeProfile}' | Mode: LIVE DEPLOY`,
      `[BOT] Executing ${activeActions.length} active deployment sequence actions...`
    ]);

    activeActions.forEach((act, idx) => {
      setTimeout(() => {
        const tagStr = act.tag ? `[${act.tag}] ` : '';
        setLogs(prev => [
          ...prev,
          `[ACTION #${idx + 1}] ${tagStr}Select ${act.unit_name} -> Deploy (${act.x}, ${act.y}) x${act.repeat_count} [Delay ${act.delay}s]`
        ]);
      }, (idx + 1) * 800);
    });

    setTimeout(() => {
      setAttackCount(prev => prev + 1);
      setLogs(prev => [...prev, `[BOT] Battle completed for profile '${activeProfile}'! Return home executed.`]);
      setBotRunning(false);
    }, (activeActions.length + 1) * 800 + 1000);
  };

  const handleStop = () => {
    if (!botRunning) return;
    setBotRunning(false);
    setLogs(prev => [...prev, '[BOT] Thread stopped gracefully. All actions canceled.']);
  };

  // Image Canvas Click Handler
  const handleImageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!imageRef.current || isDragging) return;

    const rect = imageRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    const realX = Math.round((clickX / rect.width) * 1600);
    const realY = Math.round((clickY / rect.height) * 900);

    const boundedX = Math.max(0, Math.min(1600, realX));
    const boundedY = Math.max(0, Math.min(900, realY));

    if (isMovePositionMode) {
      if (editingActionId) {
        setDeployActions(prev => {
          const next = prev.map(a => a.id === editingActionId ? { ...a, x: boundedX, y: boundedY } : a);
          pushHistory(next);
          return next;
        });
        setActionX(boundedX);
        setActionY(boundedY);
        setStatusMsg(`🎯 Updated Action coordinates to (${boundedX}, ${boundedY})`);
      } else {
        setStatusMsg(`⚠️ Please select an action first before moving position!`);
      }
      setIsMovePositionMode(false);
    } else {
      setActionX(boundedX);
      setActionY(boundedY);
    }
  };

  // Drag & Drop Markers logic
  const handleMarkerMouseDown = (e: React.MouseEvent, actionId: string, initialCoords: { x: number; y: number }) => {
    e.stopPropagation();
    setIsDragging(true);
    setDraggingActionId(actionId);
    setEditingActionId(actionId);

    const act = deployActions.find(a => a.id === actionId);
    if (act) {
      setSelectedUnitId(act.unit_id);
      setActionX(act.x);
      setActionY(act.y);
      setActionRepeat(act.repeat_count);
      setActionDelay(act.delay);
      setActionTag(act.tag || 'Main Army');
    }

    const handleMouseMove = (moveEvent: MouseEvent) => {
      if (!imageRef.current) return;
      const rect = imageRef.current.getBoundingClientRect();
      const moveX = moveEvent.clientX - rect.left;
      const moveY = moveEvent.clientY - rect.top;

      let realX = Math.round((moveX / rect.width) * 1600);
      let realY = Math.round((moveY / rect.height) * 900);

      realX = Math.max(0, Math.min(1600, realX));
      realY = Math.max(0, Math.min(900, realY));

      if (moveEvent.shiftKey) {
        realX = Math.round(realX / 10) * 10;
        realY = Math.round(realY / 10) * 10;
      }

      setDragCurrentCoords({ x: realX, y: realY });
      setActionX(realX);
      setActionY(realY);

      setDeployActions(prev => prev.map(a => a.id === actionId ? { ...a, x: realX, y: realY } : a));
    };

    const handleMouseUp = () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      setIsDragging(false);
      setDraggingActionId(null);
      setDragCurrentCoords(null);

      setDeployActions(latest => {
        pushHistory(latest);
        return latest;
      });
      setStatusMsg(`📍 Dropped Marker at new position.`);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  // Add Deploy Action
  const handleAddDeployAction = () => {
    const unitOpt = UNIT_CATALOG.find(u => u.id === selectedUnitId) || UNIT_CATALOG[0];
    const newAction: DeployAction = {
      id: `act_${Date.now()}`,
      unit_id: unitOpt.id,
      unit_name: unitOpt.name,
      unit_type: unitOpt.type,
      x: actionX,
      y: actionY,
      delay: actionDelay,
      repeat_count: actionRepeat,
      enabled: true,
      tag: actionTag || 'Main Army'
    };

    const nextActions = [...deployActions, newAction];
    setDeployActions(nextActions);
    pushHistory(nextActions);
    setStatusMsg(`➕ Added Action #${nextActions.length}: ${unitOpt.name} [${newAction.tag}] at (${actionX}, ${actionY})`);
  };

  // Save Edited Action
  const handleSaveEditedAction = () => {
    if (!editingActionId) return;
    const unitOpt = UNIT_CATALOG.find(u => u.id === selectedUnitId) || UNIT_CATALOG[0];

    const nextActions = deployActions.map(act => {
      if (act.id === editingActionId) {
        return {
          ...act,
          unit_id: unitOpt.id,
          unit_name: unitOpt.name,
          unit_type: unitOpt.type,
          x: actionX,
          y: actionY,
          delay: actionDelay,
          repeat_count: actionRepeat,
          tag: actionTag
        };
      }
      return act;
    });

    setDeployActions(nextActions);
    pushHistory(nextActions);
    setStatusMsg(`💾 Saved changes to Action`);
  };

  // Duplicate action
  const handleDuplicateAction = (act: DeployAction) => {
    const newAction: DeployAction = {
      ...act,
      id: `act_${Date.now()}`,
      x: Math.min(1550, act.x + 25),
      y: Math.min(850, act.y + 25)
    };
    const nextActions = [...deployActions, newAction];
    setDeployActions(nextActions);
    pushHistory(nextActions);
    setStatusMsg(`📋 Duplicated Action #${nextActions.length}`);
  };

  // Delete action
  const handleDeleteAction = (id: string) => {
    const nextActions = deployActions.filter(a => a.id !== id);
    setDeployActions(nextActions);
    pushHistory(nextActions);
    if (editingActionId === id) setEditingActionId(null);
    setStatusMsg(`🗑️ Deleted action`);
  };

  // Move action sequence order
  const handleMoveAction = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === deployActions.length - 1) return;

    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    const nextActions = [...deployActions];
    const temp = nextActions[index];
    nextActions[index] = nextActions[targetIndex];
    nextActions[targetIndex] = temp;

    setDeployActions(nextActions);
    pushHistory(nextActions);
    setStatusMsg(`Reordered sequence position`);
  };

  // Toggle action enabled
  const handleToggleActionEnabled = (id: string) => {
    const nextActions = deployActions.map(a => a.id === id ? { ...a, enabled: !a.enabled } : a);
    setDeployActions(nextActions);
    pushHistory(nextActions);
  };

  const handleStartEditAction = (act: DeployAction) => {
    setEditingActionId(act.id);
    setSelectedUnitId(act.unit_id);
    setActionX(act.x);
    setActionY(act.y);
    setActionRepeat(act.repeat_count);
    setActionDelay(act.delay);
    setActionTag(act.tag || 'Main Army');
  };

  // Filter & Grouped Actions
  const filteredActions = deployActions.filter(a => activeTagFilter === 'All Tags' || a.tag === activeTagFilter);

  const groupedActions: Record<string, DeployAction[]> = {};
  deployActions.forEach(act => {
    const t = act.tag || 'Main Army';
    if (activeTagFilter !== 'All Tags' && t !== activeTagFilter) return;
    if (!groupedActions[t]) groupedActions[t] = [];
    groupedActions[t].push(act);
  });

  return (
    <div className="min-h-screen bg-[#18181B] text-[#F4F4F5] flex flex-col font-sans selection:bg-[#3B82F6] selection:text-white">
      {/* Header */}
      <header className="bg-[#27272A] border-b border-[#3F3F46] px-6 py-3.5 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-3">
          <span className="text-xl">⚔️</span>
          <h1 className="text-lg font-bold tracking-tight text-[#F4F4F5]">Clash Auto Farm Pro</h1>
          <span className="bg-[#3B82F6] text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full">v2.0 LIVE</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-[#18181B] px-3.5 py-1 rounded-full border border-[#3F3F46]">
            <span className={`w-2.5 h-2.5 rounded-full ${botRunning ? 'bg-[#10B981] animate-pulse' : 'bg-[#EF4444]'}`}></span>
            <span className="text-xs font-semibold text-[#A1A1AA]">
              {botRunning ? 'Status: Running Battle' : 'Status: Ready'}
            </span>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 flex flex-col gap-5">

        {/* Top Control Header Card */}
        <div className="bg-[#27272A] border border-[#3F3F46] rounded-xl p-4 flex flex-wrap items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-3">
            <Cpu className="w-5 h-5 text-[#3B82F6]" />
            <div>
              <div className="text-sm font-bold text-[#F4F4F5]">📱 NoxPlayer (127.0.0.1:5555)</div>
              <div className="text-xs text-[#A1A1AA]">PySide6 Multi-thread ADB Engine</div>
            </div>
            <span className="bg-[#18181B] text-[#60A5FA] font-bold text-xs px-3 py-1 rounded-md border border-[#3F3F46] ml-2">
              Attacks : {attackCount}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleStart}
              disabled={botRunning}
              className={`flex items-center gap-2 px-5 py-2 rounded-lg font-bold text-sm transition-all shadow-sm ${
                botRunning
                  ? 'bg-gray-700 text-gray-400 cursor-not-allowed'
                  : 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white active:scale-95'
              }`}
            >
              <Play className="w-4 h-4 fill-current" />
              Start Bot
            </button>
            <button
              onClick={handleStop}
              disabled={!botRunning}
              className={`flex items-center gap-2 px-5 py-2 rounded-lg font-bold text-sm transition-all shadow-sm ${
                !botRunning
                  ? 'bg-gray-700 text-gray-400 cursor-not-allowed'
                  : 'bg-[#DC2626] hover:bg-[#B91C1C] text-white active:scale-95'
              }`}
            >
              <Square className="w-4 h-4 fill-current" />
              Stop Bot
            </button>
          </div>
        </div>

        {/* Config Profile Management Banner */}
        <div className="bg-[#27272A] border border-[#3F3F46] rounded-xl p-3 flex flex-wrap items-center justify-between gap-3 shadow-sm">
          <div className="flex items-center gap-3">
            <Sliders className="w-5 h-5 text-[#3B82F6]" />
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#A1A1AA]">Profile:</span>
              <select
                value={activeProfile}
                onChange={(e) => handleSelectProfile(e.target.value)}
                className="bg-[#18181B] border border-[#3F3F46] text-[#F4F4F5] text-xs font-bold px-3 py-1.5 rounded-lg focus:outline-none focus:border-[#3B82F6] cursor-pointer"
              >
                {profiles.map(p => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={handleSaveConfig}
                className="flex items-center gap-1 px-3 py-1.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold rounded-lg transition shadow-sm"
              >
                <Save className="w-3.5 h-3.5" /> Save
              </button>
              <button
                onClick={handleCreateProfile}
                className="flex items-center gap-1 px-3 py-1.5 bg-[#27272A] hover:bg-[#3F3F46] border border-[#3F3F46] text-[#F4F4F5] text-xs font-bold rounded-lg transition"
              >
                ➕ New Profile
              </button>
            </div>
          </div>

          {/* Master Toolbar Controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsMovePositionMode(!isMovePositionMode)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition border ${
                isMovePositionMode
                  ? 'bg-amber-500 text-black border-amber-400 ring-2 ring-amber-400/50 animate-pulse'
                  : 'bg-[#18181B] text-[#F4F4F5] border-[#3F3F46] hover:bg-[#27272A]'
              }`}
            >
              <Crosshair className="w-3.5 h-3.5" />
              Chuyển Vị Trí (Move)
            </button>

            <select
              value={activeTagFilter}
              onChange={e => setActiveTagFilter(e.target.value)}
              className="bg-[#18181B] border border-[#3F3F46] text-[#F4F4F5] text-xs font-bold px-3 py-1.5 rounded-lg focus:outline-none focus:border-[#3B82F6] cursor-pointer"
            >
              <option value="All Tags">All Tags Filter</option>
              {PRESET_TAGS.map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>

            <button
              onClick={() => setIsGroupedView(!isGroupedView)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition border ${
                isGroupedView
                  ? 'bg-[#3B82F6] text-white border-blue-400'
                  : 'bg-[#18181B] text-[#A1A1AA] border-[#3F3F46] hover:text-white'
              }`}
            >
              <Folder className="w-3.5 h-3.5" />
              {isGroupedView ? 'Grouped View' : 'Flat View'}
            </button>
          </div>
        </div>

        {/* Main Tab Navigation */}
        <div className="flex flex-wrap border-b border-[#3F3F46] gap-2">
          <button
            onClick={() => setActiveTab('deploy')}
            className={`flex items-center gap-2 px-5 py-2.5 font-semibold text-sm rounded-t-lg transition-colors border-t border-x border-transparent ${
              activeTab === 'deploy'
                ? 'bg-[#27272A] text-[#3B82F6] border-[#3F3F46] border-b-[#27272A] -mb-px font-bold'
                : 'text-[#A1A1AA] hover:text-[#F4F4F5] bg-[#18181B]'
            }`}
          >
            <Target className="w-4 h-4 text-[#3B82F6]" />
            Live Deploy Interactive Editor
          </button>
          <button
            onClick={() => setActiveTab('battle')}
            className={`flex items-center gap-2 px-5 py-2.5 font-semibold text-sm rounded-t-lg transition-colors border-t border-x border-transparent ${
              activeTab === 'battle'
                ? 'bg-[#27272A] text-[#3B82F6] border-[#3F3F46] border-b-[#27272A] -mb-px font-bold'
                : 'text-[#A1A1AA] hover:text-[#F4F4F5] bg-[#18181B]'
            }`}
          >
            <Swords className="w-4 h-4" />
            General Battle Filters
          </button>
          <button
            onClick={() => setActiveTab('wall')}
            className={`flex items-center gap-2 px-5 py-2.5 font-semibold text-sm rounded-t-lg transition-colors border-t border-x border-transparent ${
              activeTab === 'wall'
                ? 'bg-[#27272A] text-[#3B82F6] border-[#3F3F46] border-b-[#27272A] -mb-px font-bold'
                : 'text-[#A1A1AA] hover:text-[#F4F4F5] bg-[#18181B]'
            }`}
          >
            <Layers className="w-4 h-4" />
            Wall Auto Upgrade
          </button>
          <button
            onClick={() => setActiveTab('stats')}
            className={`flex items-center gap-2 px-5 py-2.5 font-semibold text-sm rounded-t-lg transition-colors border-t border-x border-transparent ${
              activeTab === 'stats'
                ? 'bg-[#27272A] text-[#3B82F6] border-[#3F3F46] border-b-[#27272A] -mb-px font-bold'
                : 'text-[#A1A1AA] hover:text-[#F4F4F5] bg-[#18181B]'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            Session Statistics
          </button>
        </div>

        {/* Tab Content Box */}
        <div className="bg-[#27272A] border border-[#3F3F46] rounded-xl p-5 shadow-sm min-h-[400px]">
          {activeTab === 'deploy' && (
            <div className="flex flex-col gap-6">

              {/* Battlefield Visual Editor & Controls Split Layout */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

                {/* Left 7 Columns: Interactive Battlefield Screen */}
                <div className="lg:col-span-7 flex flex-col gap-3">
                  <div className="flex flex-wrap items-center justify-between text-xs font-semibold text-[#A1A1AA] gap-2">
                    <span className="flex items-center gap-1.5 text-[#60A5FA]">
                      <Crosshair className="w-4 h-4" />
                      Tactical Live Deploy Canvas (1600 x 900)
                    </span>
                    <div className="flex items-center gap-2">
                      {hasUnsavedChanges && (
                        <span className="bg-amber-500/20 text-amber-400 border border-amber-500/40 text-[10px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1 animate-pulse">
                          <AlertCircle className="w-3 h-3" /> Chưa lưu thay đổi
                        </span>
                      )}
                      <button
                        onClick={handleUndo}
                        disabled={historyIndex <= 0}
                        className="flex items-center gap-1 px-2.5 py-1 bg-[#18181B] hover:bg-[#27272A] disabled:opacity-30 border border-[#3F3F46] text-[#F4F4F5] rounded text-[11px] font-medium transition"
                      >
                        <Undo2 className="w-3 h-3" /> Undo
                      </button>
                      <button
                        onClick={handleRedo}
                        disabled={historyIndex >= history.length - 1}
                        className="flex items-center gap-1 px-2.5 py-1 bg-[#18181B] hover:bg-[#27272A] disabled:opacity-30 border border-[#3F3F46] text-[#F4F4F5] rounded text-[11px] font-medium transition"
                      >
                        <Redo2 className="w-3 h-3" /> Redo
                      </button>
                    </div>
                  </div>

                  <div
                    ref={imageRef}
                    onClick={handleImageClick}
                    className={`relative w-full aspect-[16/9] bg-[#0A0A0C] border-2 rounded-xl overflow-hidden flex items-center justify-center group shadow-lg select-none ${
                      isMovePositionMode ? 'cursor-crosshair border-amber-400 ring-4 ring-amber-400/30' : 'cursor-default border-[#3F3F46]'
                    }`}
                    style={{
                      backgroundImage: 'radial-gradient(#27272A 1.5px, transparent 1.5px)',
                      backgroundSize: '24px 24px'
                    }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-[#1E293B]/90 via-[#0F172A]/90 to-[#020617]/90 opacity-80 pointer-events-none" />

                    {/* Village Grid Lines Representation */}
                    <div className="absolute inset-0 border border-white/5 pointer-events-none grid grid-cols-4 grid-rows-4" />

                    <div className="absolute top-3 left-3 bg-black/80 backdrop-blur-sm px-3 py-1 rounded-md text-[11px] font-mono text-[#A1A1AA] border border-white/10 z-10 flex items-center gap-2 pointer-events-none">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      <span>LIVE DEPLOYMENT CANVAS</span>
                    </div>

                    {/* Crosshair Guide Lines when dragging */}
                    {isDragging && dragCurrentCoords && (
                      <>
                        <div
                          className="absolute top-0 bottom-0 w-px bg-amber-400/80 border-r border-dashed border-amber-300 pointer-events-none z-30"
                          style={{ left: `${(dragCurrentCoords.x / 1600) * 100}%` }}
                        />
                        <div
                          className="absolute left-0 right-0 h-px bg-amber-400/80 border-b border-dashed border-amber-300 pointer-events-none z-30"
                          style={{ top: `${(dragCurrentCoords.y / 900) * 100}%` }}
                        />
                      </>
                    )}

                    {/* Render Live Deploy Action Markers with Tag Colors */}
                    {deployActions.map((act, idx) => {
                      const tagVal = act.tag || 'Main Army';
                      if (activeTagFilter !== 'All Tags' && tagVal !== activeTagFilter) return null;

                      const leftPct = (act.x / 1600) * 100;
                      const topPct = (act.y / 900) * 100;
                      const isEditing = act.id === editingActionId;
                      const isCurrentlyDragging = isDragging && draggingActionId === act.id;
                      const unitOpt = UNIT_CATALOG.find(u => u.id === act.unit_id);
                      const tagColor = TAG_COLOR_MAP[tagVal] || DEFAULT_TAG_COLOR;

                      return (
                        <div
                          key={act.id}
                          onMouseDown={(e) => handleMarkerMouseDown(e, act.id, { x: act.x, y: act.y })}
                          className={`absolute transform -translate-x-1/2 -translate-y-1/2 transition-transform cursor-grab active:cursor-grabbing select-none ${
                            isCurrentlyDragging
                              ? 'z-40 scale-125'
                              : act.enabled
                                ? 'z-20 opacity-100 hover:scale-110'
                                : 'z-10 opacity-40 hover:opacity-80 scale-90'
                          }`}
                          style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                        >
                          <div className={`relative flex items-center justify-center w-8 h-8 rounded-full border-2 text-xs font-bold text-white shadow-xl ${
                            isCurrentlyDragging
                              ? 'bg-amber-500 border-white ring-4 ring-amber-400/80 shadow-amber-500/50 shadow-2xl animate-pulse'
                              : isEditing
                                ? 'bg-amber-500 border-white ring-4 ring-amber-400/50'
                                : `${tagColor.bg} border-white`
                          }`}>
                            <span>{idx + 1}</span>
                            <span className="absolute -top-1 -right-1 text-[10px]">{unitOpt?.icon}</span>
                          </div>
                          <div className={`absolute top-9 left-1/2 -translate-x-1/2 text-white text-[10px] px-2 py-0.5 rounded whitespace-nowrap border font-mono shadow-md pointer-events-none flex items-center gap-1.5 ${
                            isCurrentlyDragging
                              ? 'bg-amber-900/95 border-amber-400 text-amber-200 text-xs py-1 px-2.5 font-bold z-50 shadow-xl'
                              : 'bg-black/85 border-white/20'
                          }`}>
                            {isCurrentlyDragging && <Move className="w-3 h-3 text-amber-300 animate-spin" />}
                            <span>{act.unit_name} ({act.x},{act.y}) [{tagVal}]</span>
                            {!isCurrentlyDragging && <span>x{act.repeat_count}</span>}
                            {isCurrentlyDragging && isShiftPressed && (
                              <span className="bg-emerald-500 text-black text-[9px] font-bold px-1 rounded">SNAP 10px</span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="bg-[#18181B] border border-[#3F3F46] p-2.5 rounded-lg text-xs font-mono text-[#A1A1AA] flex flex-wrap items-center justify-between gap-2">
                    <span className="flex items-center gap-2">
                      <span className="text-amber-400 font-bold">💡 Hướng dẫn Drag & Drop:</span>
                      <span>Nhấn giữ chuột trái vào Marker để kéo thả. Bật 'Chuyển Vị Trí' để nhấp chọn điểm mới. Giữ Shift để Snap 10px.</span>
                    </span>
                    <span className="text-[#60A5FA]">Phím tắt: <kbd className="bg-[#27272A] px-1.5 py-0.5 rounded text-[#F4F4F5] border border-[#3F3F46]">Ctrl+Z</kbd> Undo | <kbd className="bg-[#27272A] px-1.5 py-0.5 rounded text-[#F4F4F5] border border-[#3F3F46]">Ctrl+Y</kbd> Redo</span>
                  </div>

                  {statusMsg && (
                    <div className="bg-[#18181B] border border-[#3B82F6]/40 text-[#60A5FA] px-3.5 py-2 rounded-lg text-xs font-medium flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-[#3B82F6]" />
                      <span>{statusMsg}</span>
                    </div>
                  )}
                </div>

                {/* Right 5 Columns: Selected Action Properties Editor */}
                <div className="lg:col-span-5 bg-[#18181B] border border-[#3F3F46] rounded-xl p-4 flex flex-col gap-4">
                  <div className="flex items-center justify-between border-b border-[#27272A] pb-2">
                    <h3 className="text-sm font-bold text-[#60A5FA] flex items-center gap-2">
                      <Sliders className="w-4 h-4 text-[#3B82F6]" />
                      {editingActionId ? 'Selected Action Properties' : 'Create Deploy Action'}
                    </h3>
                    {editingActionId && (
                      <button
                        onClick={() => setEditingActionId(null)}
                        className="text-xs text-[#A1A1AA] hover:text-white flex items-center gap-1"
                      >
                        <X className="w-3.5 h-3.5" /> Deselect
                      </button>
                    )}
                  </div>

                  {/* Unit Picker */}
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-semibold text-[#A1A1AA]">
                      1. Select Unit Type:
                    </label>
                    <div className="grid grid-cols-2 gap-1.5 max-h-40 overflow-y-auto pr-1 bg-[#0D0D0E] p-2 rounded-lg border border-[#27272A]">
                      {UNIT_CATALOG.map(unit => {
                        const isSelected = selectedUnitId === unit.id;
                        return (
                          <button
                            key={unit.id}
                            type="button"
                            onClick={() => setSelectedUnitId(unit.id)}
                            className={`flex items-center justify-between p-2 rounded-md text-xs font-medium border transition-all text-left ${
                              isSelected
                                ? 'bg-[#2563EB] text-white border-[#60A5FA] shadow-sm'
                                : 'bg-[#18181B] text-[#F4F4F5] border-[#27272A] hover:bg-[#27272A]'
                            }`}
                          >
                            <span className="flex items-center gap-2 truncate">
                              <span>{unit.icon}</span>
                              <span className="truncate">{unit.name}</span>
                            </span>
                            <span className={`text-[9px] px-1.5 py-0.5 rounded font-mono uppercase ${unit.badgeBg} text-white`}>
                              {unit.type}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Tag Selector */}
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-[#A1A1AA] flex items-center gap-1">
                      <Tag className="w-3.5 h-3.5 text-[#3B82F6]" /> Tag / Phase Group:
                    </label>
                    <div className="flex items-center gap-2">
                      <select
                        value={actionTag}
                        onChange={e => setActionTag(e.target.value)}
                        className="flex-1 bg-[#27272A] border border-[#3F3F46] text-[#F4F4F5] rounded px-3 py-1.5 text-xs outline-none focus:border-[#3B82F6]"
                      >
                        {PRESET_TAGS.map(t => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                      </select>
                      <input
                        type="text"
                        placeholder="Or custom tag..."
                        value={actionTag}
                        onChange={e => setActionTag(e.target.value)}
                        className="w-1/2 bg-[#27272A] border border-[#3F3F46] text-[#F4F4F5] rounded px-3 py-1.5 text-xs outline-none focus:border-[#3B82F6]"
                      />
                    </div>
                  </div>

                  {/* Coordinates & Move Position */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-semibold text-[#A1A1AA]">X Coordinate:</label>
                      <input
                        type="number"
                        min={0}
                        max={1600}
                        value={actionX}
                        onChange={e => setActionX(Number(e.target.value))}
                        className="bg-[#27272A] border border-[#3F3F46] text-[#F4F4F5] rounded px-3 py-1.5 text-xs outline-none focus:border-[#3B82F6]"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-semibold text-[#A1A1AA]">Y Coordinate:</label>
                      <input
                        type="number"
                        min={0}
                        max={900}
                        value={actionY}
                        onChange={e => setActionY(Number(e.target.value))}
                        className="bg-[#27272A] border border-[#3F3F46] text-[#F4F4F5] rounded px-3 py-1.5 text-xs outline-none focus:border-[#3B82F6]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-semibold text-[#A1A1AA]">Repeat Count:</label>
                      <input
                        type="number"
                        min={1}
                        max={100}
                        value={actionRepeat}
                        onChange={e => setActionRepeat(Number(e.target.value))}
                        className="bg-[#27272A] border border-[#3F3F46] text-[#F4F4F5] rounded px-3 py-1.5 text-xs outline-none focus:border-[#3B82F6]"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-semibold text-[#A1A1AA]">Delay (seconds):</label>
                      <input
                        type="number"
                        step={0.1}
                        min={0.05}
                        max={10}
                        value={actionDelay}
                        onChange={e => setActionDelay(Number(e.target.value))}
                        className="bg-[#27272A] border border-[#3F3F46] text-[#F4F4F5] rounded px-3 py-1.5 text-xs outline-none focus:border-[#3B82F6]"
                      />
                    </div>
                  </div>

                  {/* Buttons */}
                  <div className="flex items-center gap-2">
                    {editingActionId ? (
                      <button
                        onClick={handleSaveEditedAction}
                        className="flex-1 flex items-center justify-center gap-2 bg-[#10B981] hover:bg-[#059669] text-white font-bold text-xs py-2.5 rounded-lg shadow-sm transition"
                      >
                        <Save className="w-4 h-4" /> Save Action Changes
                      </button>
                    ) : (
                      <button
                        onClick={handleAddDeployAction}
                        className="flex-1 flex items-center justify-center gap-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-xs py-2.5 rounded-lg shadow-sm transition"
                      >
                        <Plus className="w-4 h-4" /> Add Deploy Action
                      </button>
                    )}

                    <button
                      onClick={() => setIsMovePositionMode(true)}
                      className="px-3 py-2.5 bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs rounded-lg transition"
                      title="Click new spot on battlefield"
                    >
                      <Crosshair className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Deployment Action List & Live Coordinate List Section */}
              <div className="bg-[#18181B] border border-[#3F3F46] rounded-xl p-4 flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between border-b border-[#27272A] pb-3 gap-2">
                  <div className="flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-[#3B82F6]" />
                    <h3 className="text-sm font-bold text-[#F4F4F5]">
                      Deployment Actions & Live Coordinates ({deployActions.length})
                    </h3>
                  </div>
                  <button
                    onClick={handleSaveConfig}
                    className="flex items-center gap-1.5 px-4 py-1.5 bg-[#10B981] hover:bg-[#059669] text-white text-xs font-bold rounded-lg transition shadow-sm"
                  >
                    <Save className="w-3.5 h-3.5" /> Save Configuration
                  </button>
                </div>

                {/* View rendering: Flat or Grouped */}
                {!isGroupedView ? (
                  <div className="flex flex-col gap-2 max-h-96 overflow-y-auto pr-1">
                    {filteredActions.map((act) => {
                      const origIndex = deployActions.findIndex(a => a.id === act.id);
                      const unitOpt = UNIT_CATALOG.find(u => u.id === act.unit_id);
                      const tagVal = act.tag || 'Main Army';
                      const tagColor = TAG_COLOR_MAP[tagVal] || DEFAULT_TAG_COLOR;

                      return (
                        <div
                          key={act.id}
                          onClick={() => handleStartEditAction(act)}
                          className={`flex flex-wrap items-center justify-between p-3 rounded-lg border transition-all gap-3 cursor-pointer ${
                            editingActionId === act.id
                              ? 'bg-[#2563EB]/20 border-[#3B82F6] ring-1 ring-[#3B82F6]'
                              : act.enabled
                                ? 'bg-[#27272A] border-[#3F3F46] hover:bg-[#3F3F46]/50'
                                : 'bg-[#18181B] border-[#27272A] opacity-50'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <input
                              type="checkbox"
                              checked={act.enabled}
                              onChange={() => handleToggleActionEnabled(act.id)}
                              onClick={e => e.stopPropagation()}
                              className="rounded border-[#3F3F46] bg-[#18181B] text-[#3B82F6]"
                            />
                            <span className="font-mono text-xs font-bold text-[#60A5FA] bg-[#18181B] px-2 py-0.5 rounded border border-[#3F3F46]">
                              #{origIndex + 1}
                            </span>
                            <span className="text-lg">{unitOpt?.icon || '⚔️'}</span>
                            <div>
                              <div className="text-xs font-bold text-[#F4F4F5] flex items-center gap-2">
                                <span>{act.unit_name}</span>
                                <span className={`text-[10px] px-2 py-0.5 rounded font-mono font-bold text-white ${tagColor.bg}`}>
                                  {tagVal}
                                </span>
                              </div>
                              <div className="text-[11px] text-[#A1A1AA] font-mono flex items-center gap-3 mt-0.5">
                                <span>Coords: ({act.x}, {act.y})</span>
                                <span>• Repeat: x{act.repeat_count}</span>
                                <span>• Delay: {act.delay}s</span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5" onClick={e => e.stopPropagation()}>
                            <button
                              disabled={origIndex === 0}
                              onClick={() => handleMoveAction(origIndex, 'up')}
                              className="p-1.5 bg-[#18181B] hover:bg-[#3F3F46] disabled:opacity-30 text-[#F4F4F5] rounded text-xs transition"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              disabled={origIndex === deployActions.length - 1}
                              onClick={() => handleMoveAction(origIndex, 'down')}
                              className="p-1.5 bg-[#18181B] hover:bg-[#3F3F46] disabled:opacity-30 text-[#F4F4F5] rounded text-xs transition"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDuplicateAction(act)}
                              className="p-1.5 bg-[#18181B] hover:bg-[#3F3F46] text-[#10B981] rounded text-xs transition"
                            >
                              <CopyPlus className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteAction(act.id)}
                              className="p-1.5 bg-[#18181B] hover:bg-[#DC2626] text-[#EF4444] hover:text-white rounded text-xs transition"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex flex-col gap-4 max-h-96 overflow-y-auto pr-1">
                    {Object.entries(groupedActions).map(([tagGroup, items]) => {
                      const tagColor = TAG_COLOR_MAP[tagGroup] || DEFAULT_TAG_COLOR;
                      return (
                        <div key={tagGroup} className="bg-[#0D0D0E] border border-[#27272A] rounded-lg p-3 flex flex-col gap-2">
                          <div className="flex items-center gap-2 border-b border-[#27272A] pb-1.5">
                            <span className={`w-3 h-3 rounded-full ${tagColor.bg}`} />
                            <span className="text-xs font-bold text-[#F4F4F5]">{tagGroup}</span>
                            <span className="text-[10px] text-[#A1A1AA] font-mono">({items.length} actions)</span>
                          </div>
                          <div className="flex flex-col gap-1.5">
                            {items.map(act => {
                              const origIndex = deployActions.findIndex(a => a.id === act.id);
                              return (
                                <div
                                  key={act.id}
                                  onClick={() => handleStartEditAction(act)}
                                  className="flex items-center justify-between bg-[#18181B] border border-[#27272A] p-2 rounded text-xs font-mono cursor-pointer hover:bg-[#27272A]"
                                >
                                  <span className="flex items-center gap-2">
                                    <span className="text-[#60A5FA] font-bold">#{origIndex + 1}</span>
                                    <span className="text-white font-sans">{act.unit_name}</span>
                                    <span className="text-[#A1A1AA]">({act.x}, {act.y})</span>
                                  </span>
                                  <span className="text-[#A1A1AA]">x{act.repeat_count} | {act.delay}s</span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'battle' && (
            <div className="flex flex-col gap-5">
              <h3 className="text-sm font-bold text-[#60A5FA]">General Battle Filters & Target Requirements</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-[#18181B] p-4 rounded-lg border border-[#3F3F46] flex flex-col gap-3">
                  <label className="text-xs font-bold text-[#A1A1AA]">Attack Side:</label>
                  <select
                    value={attackSide}
                    onChange={(e: any) => setAttackSide(e.target.value)}
                    className="bg-[#27272A] border border-[#3F3F46] text-[#F4F4F5] rounded px-3 py-2 text-xs outline-none"
                  >
                    <option value="Random">Random Side</option>
                    <option value="Top">Top Side</option>
                    <option value="Bottom">Bottom Side</option>
                    <option value="Left">Left Side</option>
                    <option value="Right">Right Side</option>
                  </select>
                </div>
                <div className="bg-[#18181B] p-4 rounded-lg border border-[#3F3F46] flex flex-col gap-3">
                  <label className="text-xs font-bold text-[#A1A1AA]">Return Home Delay (seconds):</label>
                  <input
                    type="number"
                    value={returnHomeDelay}
                    onChange={e => setReturnHomeDelay(Number(e.target.value))}
                    className="bg-[#27272A] border border-[#3F3F46] text-[#F4F4F5] rounded px-3 py-2 text-xs outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'wall' && (
            <div className="flex flex-col gap-4">
              <h3 className="text-sm font-bold text-[#60A5FA]">Wall Auto Upgrade Configuration</h3>
              <div className="bg-[#18181B] p-4 rounded-lg border border-[#3F3F46] flex flex-col gap-3">
                <label className="flex items-center gap-2 text-xs font-bold text-[#F4F4F5]">
                  <input
                    type="checkbox"
                    checked={wallEnable}
                    onChange={e => setWallEnable(e.target.checked)}
                    className="rounded border-[#3F3F46] bg-[#27272A]"
                  />
                  Enable Auto Wall Upgrade
                </label>
              </div>
            </div>
          )}

          {activeTab === 'stats' && (
            <div className="flex flex-col gap-4">
              <h3 className="text-sm font-bold text-[#60A5FA]">Session Attack & Resource Statistics</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="bg-[#18181B] p-4 rounded-lg border border-[#3F3F46] text-center">
                  <div className="text-xs text-[#A1A1AA]">Total Attacks</div>
                  <div className="text-2xl font-bold text-[#3B82F6]">{attackCount}</div>
                </div>
                <div className="bg-[#18181B] p-4 rounded-lg border border-[#3F3F46] text-center">
                  <div className="text-xs text-[#A1A1AA]">Walls Upgraded</div>
                  <div className="text-2xl font-bold text-[#10B981]">{wallGoldCount + wallElixirCount}</div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Console Log Terminal */}
        <div className="bg-[#18181B] border border-[#3F3F46] rounded-xl p-4 flex flex-col gap-2">
          <div className="flex items-center justify-between border-b border-[#27272A] pb-2">
            <div className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-[#3B82F6]" />
              <span className="text-xs font-bold text-[#A1A1AA] uppercase tracking-wider">Live System Console Output</span>
            </div>
            <button
              onClick={() => setLogs([])}
              className="text-[11px] text-[#A1A1AA] hover:text-white"
            >
              Clear Console
            </button>
          </div>
          <div className="bg-[#0A0A0C] border border-[#27272A] rounded-lg p-3 font-mono text-xs text-[#10B981] h-36 overflow-y-auto space-y-1">
            {logs.map((log, i) => (
              <div key={i} className="leading-relaxed">{log}</div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
