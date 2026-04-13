/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { Search, Plus, ChevronDown, ChevronUp, X, Trophy, Hash, Settings, RotateCcw, Check, Square, CheckSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { PlayerSeason, StatCategory, RowConstraint, GameState, Position, GameConfig } from './types';
import { TEAMS, DIVISIONS, CONFERENCES, STAT_CATEGORIES, QUALIFIERS, getTeamLogo, SB_WINNERS, NEVER_WON_SB } from './constants';

// Helper to get stat value based on category
const getStatValue = (player: PlayerSeason, category: StatCategory): number => {
  switch (category) {
    case 'Passing Yards': return player.passing_yards;
    case 'Passing TDs': return player.passing_tds;
    case 'Passer Rating': return player.passer_rating;
    case 'Completions': return player.completions;
    case 'Interceptions Thrown': return player.interceptions_thrown;
    case 'Rushing Yards': return player.rushing_yards;
    case 'Rushing TDs': return player.rushing_tds;
    case 'Carries': return player.carries;
    case 'Yards Per Carry': return player.carries >= 100 ? player.rushing_yards / player.carries : 0;
    case 'Receiving Yards': return player.receiving_yards;
    case 'Receiving TDs': return player.receiving_tds;
    case 'Receptions': return player.receptions;
    case 'Targets': return player.targets;
    case 'Scrimmage Yards': return player.scrimmage_yards;
    case 'Rush & Rec TDs': return player.rush_rec_tds;
    case 'Fantasy Points PPR': return player.fantasy_points_ppr;
    default: return 0;
  }
};

const getStatAbbr = (category: StatCategory): string => {
  return STAT_CATEGORIES.find(c => c.name === category)?.short || '';
};

// Helper to generate random row constraints
const generateRows = (config: GameConfig, category: StatCategory): RowConstraint[] => {
  const rows: RowConstraint[] = [];
  const usedCombinations = new Set<string>();

  const availableQualifiers = QUALIFIERS.filter(q => config.qualifiers.includes(q.type));

  let attempts = 0;
  while (rows.length < 5 && attempts < 100) {
    attempts++;
    const scopeType = (['NFL', 'Conference', 'Division', 'Team'] as const)[Math.floor(Math.random() * 4)];
    let scopeValue = '';
    let logos: string[] = [];

    if (scopeType === 'NFL') {
      scopeValue = 'NFL';
      logos = ['https://upload.wikimedia.org/wikipedia/en/a/a2/National_Football_League_logo.svg'];
    } else if (scopeType === 'Conference') {
      scopeValue = CONFERENCES[Math.floor(Math.random() * CONFERENCES.length)];
      logos = [scopeValue === 'AFC' ? 'https://a.espncdn.com/i/teamlogos/nfl/500/afc.png' : 'https://a.espncdn.com/i/teamlogos/nfl/500/nfc.png'];
    } else if (scopeType === 'Division') {
      scopeValue = DIVISIONS[Math.floor(Math.random() * DIVISIONS.length)];
      const divisionTeams = TEAMS.filter(t => t.division === scopeValue);
      logos = divisionTeams.map(t => getTeamLogo(t.id));
    } else {
      const team = TEAMS[Math.floor(Math.random() * TEAMS.length)];
      scopeValue = team.id;
      logos = [getTeamLogo(team.id)];
    }

    // Generate a sub-range within the user's selected range
    const totalRange = config.yearRange.end - config.yearRange.start;
    let start, end;
    
    const rand = Math.random();
    if (rand < 0.3) {
      // 30% chance: Single specific year
      start = config.yearRange.start + Math.floor(Math.random() * (totalRange + 1));
      end = start;
    } else if (rand < 0.6) {
      // 30% chance: Full range
      start = config.yearRange.start;
      end = config.yearRange.end;
    } else {
      // 40% chance: Specific gap (5, 10, 15, 20)
      const possibleGaps = [5, 10, 15, 20].filter(g => g <= totalRange);
      if (possibleGaps.length > 0) {
        const gap = possibleGaps[Math.floor(Math.random() * possibleGaps.length)];
        start = config.yearRange.start + Math.floor(Math.random() * (totalRange - gap + 1));
        end = start + gap;
      } else {
        // Fallback to full range
        start = config.yearRange.start;
        end = config.yearRange.end;
      }
    }

    // Qualifier logic with specific probabilities:
    // No Constraint: 40%
    // Position: 30%
    // Won Super Bowl: 20%
    // Never Won Super Bowl: 10%
    const qRand = Math.random();
    let qualifier: RowConstraint['qualifier'] | undefined;

    if (qRand > 0.4) {
      let qType: string = '';
      if (qRand <= 0.7) {
        qType = 'POSITION';
      } else if (qRand <= 0.9) {
        qType = 'WON SUPER BOWL';
      } else {
        qType = 'NEVER WON SUPER BOWL';
      }

      if (config.qualifiers.includes(qType)) {
        const qTemplate = QUALIFIERS.find(q => q.type === qType);
        if (qTemplate) {
          let value = qTemplate.values[Math.floor(Math.random() * qTemplate.values.length)];
          
          if (qType === 'POSITION') {
            let validPositions: string[] = [];
            if (category.includes('Passing')) {
              validPositions = ['QB'];
            } else if (category.includes('Rushing')) {
              validPositions = ['QB', 'RB'];
            } else if (category.includes('Receiving') || category.includes('Receptions')) {
              validPositions = ['WR', 'TE', 'RB'];
            } else {
              // Scrimmage Yards, Fantasy Points, Rush & Rec TDs
              validPositions = ['QB', 'RB', 'WR', 'TE'];
            }
            value = validPositions[Math.floor(Math.random() * validPositions.length)];
          }

          // Validate WON SUPER BOWL
          if (qType === 'WON SUPER BOWL') {
            let possible = false;
            
            // Check if team never won
            if (scopeType === 'Team' && NEVER_WON_SB.includes(scopeValue)) {
              possible = false;
            } else {
              // Check if any team in scope won in the year range
              for (let y = start; y <= end; y++) {
                const winner = SB_WINNERS[y];
                if (!winner) continue;

                if (scopeType === 'NFL') {
                  possible = true;
                  break;
                } else if (scopeType === 'Conference') {
                  const winnerTeam = TEAMS.find(t => t.id === winner);
                  if (winnerTeam?.conference === scopeValue) {
                    possible = true;
                    break;
                  }
                } else if (scopeType === 'Division') {
                  const winnerTeam = TEAMS.find(t => t.id === winner);
                  if (winnerTeam?.division === scopeValue) {
                    possible = true;
                    break;
                  }
                } else if (scopeType === 'Team') {
                  if (winner === scopeValue) {
                    possible = true;
                    break;
                  }
                }
              }
            }
            
            if (!possible) {
              // If not possible, skip qualifier for this row
              qualifier = undefined;
            } else {
              qualifier = {
                type: qTemplate.type as any,
                value: value,
                scope: qTemplate.scope as any
              };
            }
          } else if (qType === 'NEVER WON SUPER BOWL') {
            let possible = true;
            if (scopeType === 'Team' && !NEVER_WON_SB.includes(scopeValue)) {
              possible = false;
            }
            
            if (!possible) {
              qualifier = undefined;
            } else {
              qualifier = {
                type: qTemplate.type as any,
                value: value,
                scope: qTemplate.scope as any
              };
            }
          } else {
            qualifier = {
              type: qTemplate.type as any,
              value: value,
              scope: qTemplate.scope as any
            };
          }
        }
      }
    }

    const comboKey = `${scopeValue}-${start}-${end}-${qualifier?.value || 'none'}`;
    if (!usedCombinations.has(comboKey)) {
      usedCombinations.add(comboKey);
      rows.push({
        id: Math.random().toString(36).substr(2, 9),
        scope: { type: scopeType, value: scopeValue, logos },
        yearRange: { start, end },
        qualifier
      });
    }
  }
  return rows;
};

// Custom Checkbox Component
const Checkbox = ({ label, checked, onChange }: { label: string, checked: boolean, onChange: (val: boolean) => void, key?: string }) => (
  <button onclick="{()" ==""> onChange(!checked)}
    className={`flex items-center gap-3 p-3 rounded-xl border transition-all text-left ${
      checked ? 'bg-nfl-green/10 border-nfl-green/30 text-white' : 'bg-white/[0.02] border-white/5 text-white/30 hover:border-white/10'
    }`}
  >
    {checked ? <checksquare size="{18}" classname="text-nfl-green"/> : <square size="{18}"/>}
    <span classname="text-xs font-mono font-bold uppercase tracking-wider">{label}</span>
  </button>
);

// Custom Range Slider Component
const RangeSlider = ({ min, max, value, onChange }: { min: number, max: number, value: { start: number, end: number }, onChange: (val: { start: number, end: number }) => void }) => {
  const range = max - min;
  const leftPos = ((value.start - min) / range) * 100;
  const rightPos = ((value.end - min) / range) * 100;

  return (
    <div classname="relative h-12 flex items-center">
      <div classname="absolute w-full h-1.5 bg-white/5 rounded-full"/>
      <div classname="absolute h-1.5 bg-nfl-green rounded-full shadow-[0_0_15px_rgba(0,255,136,0.3)]" style="{{" left:="" `${leftpos}%`,="" width:="" `${rightpos="" -="" leftpos}%`="" }}=""/>
      <input type="range" min="{min}" max="{max}" value="{value.start}" onchange="{(e)" ==""> {
          const val = Math.min(parseInt(e.target.value), value.end);
          onChange({ ...value, start: val });
        }}
        className="absolute w-full appearance-none bg-transparent pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:shadow-xl [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:border-4 [&::-webkit-slider-thumb]:border-nfl-dark"
      />
      <input type="range" min="{min}" max="{max}" value="{value.end}" onchange="{(e)" ==""> {
          const val = Math.max(parseInt(e.target.value), value.start);
          onChange({ ...value, end: val });
        }}
        className="absolute w-full appearance-none bg-transparent pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:shadow-xl [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:border-4 [&::-webkit-slider-thumb]:border-nfl-dark"
      />
    </div>
  );
};
const qualifiesForRow = (p: PlayerSeason, row: RowConstraint, careerInfo?: { start: number, end: number, hasRing: boolean }, playerName?: string) => {
  if (playerName && p.player.trim().toLowerCase() !== playerName.trim().toLowerCase()) return false;
  
  // Year range
  if (p.year < row.yearRange.start || p.year > row.yearRange.end) return false;

  // Scope
  if (row.scope.type === 'Conference' && p.conference !== row.scope.value) return false;
  if (row.scope.type === 'Division' && p.division !== row.scope.value) return false;
  if (row.scope.type === 'Team' && p.team !== row.scope.value) return false;

  // Qualifier
  if (row.qualifier) {
    if (row.qualifier.scope === 'SAME SEASON') {
      if (row.qualifier.type === 'POSITION') {
        if (row.qualifier.value === 'Non-QB') {
          if (p.position === 'QB') return false;
        } else if (p.position !== row.qualifier.value) {
          return false;
        }
      }
      if (row.qualifier.type === 'WON SUPER BOWL' && !p.super_bowl_winner_season) return false;
    } else {
      // ANYTIME IN CAREER
      if (row.qualifier.type === 'NEVER WON SUPER BOWL' && careerInfo?.hasRing) return false;
    }
  }

  return true;
};

export default function App() {
  const [players, setPlayers] = useState<playerseason[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [gameState, setGameState] = useState<gamestate |="" null="">(null);
  const [activeSearchRow, setActiveSearchRow] = useState<string |="" null="">(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedRows, setExpandedRows] = useState<record<string, boolean="">>({});
  const [error, setError] = useState<string |="" null="">(null);
  const [isConfigOpen, setIsConfigOpen] = useState(true);

  const DEFAULT_CONFIG: GameConfig = {
    categories: STAT_CATEGORIES.map(c => c.name),
    qualifiers: QUALIFIERS.map(q => q.type),
    yearRange: { start: 1999, end: 2024 }
  };

  const [config, setConfig] = useState<gameconfig>(DEFAULT_CONFIG);

  useEffect(() => {
    fetch('https://docs.google.com/spreadsheets/d/1kizN1j0cjMJkwAfIm3TWlntmitSXpYOUOZmph83iKsQ/export?format=csv&gid=0')
      .then(res => res.text())
      .then(csvText => {
        const lines = csvText.trim().split('\n');
        const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
        const records: PlayerSeason[] = lines.slice(1).map(line => {
          const values = line.split(',').map(v => v.trim().replace(/"/g, ''));
          const obj: any = {};
          headers.forEach((h, i) => {
            const val = values[i] || '';
            if (['year','passing_yards','passing_tds','interceptions_thrown','completions','rushing_yards','rushing_tds','carries','receptions','receiving_yards','receiving_tds','targets','scrimmage_yards','rush_rec_tds'].includes(h)) {
              obj[h] = parseInt(val) || 0;
            } else if (['passer_rating','fantasy_points_ppr'].includes(h)) {
              obj[h] = parseFloat(val) || 0;
            } else if (['super_bowl_winner_season'].includes(h)) {
              obj[h] = val === 'true' || val === 'TRUE';
            } else if (h === 'draft_round') {
              obj[h] = val === 'Undrafted' ? 'Undrafted' : (parseInt(val) || 'Undrafted');
            } else {
              obj[h] = val;
            }
          });
          return obj as PlayerSeason;
        });
        setPlayers(records);
        setLoadingData(false);
      })
      .catch(err => {
        console.error('Failed to load players:', err);
        setLoadingData(false);
      });
  }, []);

  const startNewGame = React.useCallback((customConfig?: GameConfig) => {
    const activeConfig = customConfig || config;
    const filteredCategories = STAT_CATEGORIES.filter(c => activeConfig.categories.includes(c.name));
    const category = filteredCategories[Math.floor(Math.random() * filteredCategories.length)] || STAT_CATEGORIES[0];
    
    const rows = generateRows(activeConfig, category.name as StatCategory);
    setGameState({
      category: category.name as StatCategory,
      rows,
      picks: rows.reduce((acc, row) => ({ ...acc, [row.id]: null }), {}),
      totalScore: 0,
      totalGuesses: 0,
      config: activeConfig
    });
    setExpandedRows({});
    setError(null);
    setIsConfigOpen(false);
  }, [config]);

  const playerCareerInfo = useMemo(() => {
    const info: Record<string, {="" start:="" number,="" end:="" number,="" hasring:="" boolean="" }=""> = {};
    players.forEach(p => {
      if (!info[p.player]) {
        info[p.player] = { start: p.year, end: p.year, hasRing: p.super_bowl_winner_season };
      } else {
        info[p.player].start = Math.min(info[p.player].start, p.year);
        info[p.player].end = Math.max(info[p.player].end, p.year);
        if (p.super_bowl_winner_season) info[p.player].hasRing = true;
      }
    });
    return info;
  }, [players]);

  const filteredPlayers = useMemo(() => {
    if (searchQuery.length < 2) return [];
    const uniqueNames = Object.keys(playerCareerInfo);
    const query = searchQuery.trim().toLowerCase();
    
    return uniqueNames
      .filter(name => {
        const career = `${playerCareerInfo[name].start}-${playerCareerInfo[name].end}`;
        return name.toLowerCase().includes(query) || career.includes(query);
      })
      .map(name => {
        const start = playerCareerInfo[name].start;
        const end = playerCareerInfo[name].end;
        return {
          name,
          years: start === end ? `${start}` : `${start}-${end}`
        };
      })
      .sort((a, b) => {
        // Prioritize exact name matches or starts with
        const aName = a.name.toLowerCase();
        const bName = b.name.toLowerCase();
        if (aName === query) return -1;
        if (bName === query) return 1;
        if (aName.startsWith(query) && !bName.startsWith(query)) return -1;
        if (!aName.startsWith(query) && bName.startsWith(query)) return 1;
        return 0;
      })
      .slice(0, 15);
  }, [searchQuery, playerCareerInfo]);

  const handlePlayerSelect = React.useCallback((playerName: string) => {
    if (!gameState || !activeSearchRow) return;

    const row = gameState.rows.find(r => r.id === activeSearchRow)!;
    
    // Find all qualifying seasons for this player
    const qualifyingSeasons = players.filter(p => qualifiesForRow(p, row, playerCareerInfo[playerName], playerName));

    if (qualifyingSeasons.length === 0) {
      setError("Player doesn't qualify for this row");
      setTimeout(() => setError(null), 3000);
      return;
    }

    // Auto-select best season
    const bestSeason = qualifyingSeasons.reduce((prev, current) => {
      return getStatValue(current, gameState.category) > getStatValue(prev, gameState.category) ? current : prev;
    });

    const newPicks = { ...gameState.picks, [activeSearchRow]: bestSeason };
    const newTotalScore = Object.values(newPicks).reduce((sum: number, p) => {
      const player = p as PlayerSeason | null;
      return sum + (player ? getStatValue(player, gameState.category) : 0);
    }, 0);

    setGameState({
      ...gameState,
      picks: newPicks,
      totalScore: newTotalScore,
      totalGuesses: gameState.totalGuesses + 1
    });
    setActiveSearchRow(null);
    setSearchQuery('');
  }, [gameState, activeSearchRow, players]);

  const getPercentile = (playerSeason: PlayerSeason, row: RowConstraint, category: StatCategory) => {
    const allQualifying = players.filter(p => qualifiesForRow(p, row, playerCareerInfo[p.player]));

    const values = allQualifying.map(p => getStatValue(p, category)).sort((a, b) => a - b);
    const value = getStatValue(playerSeason, category);
    const index = values.lastIndexOf(value);
    return Math.round((index / (values.length - 1)) * 100);
  };

  const getTop5 = (row: RowConstraint, category: StatCategory) => {
    const allQualifying = players.filter(p => qualifiesForRow(p, row, playerCareerInfo[p.player]));

    return allQualifying
      .sort((a, b) => getStatValue(b, category) - getStatValue(a, category))
      .slice(0, 5);
  };

  const categoryInfo = gameState ? STAT_CATEGORIES.find(c => c.name === gameState.category) : null;

  if (loadingData) {
    return (
      <div classname="min-h-screen flex items-center justify-center bg-nfl-dark text-white">
        <div classname="text-center">
          <div classname="w-16 h-16 border-4 border-nfl-green border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <h2 classname="text-2xl font-display font-black uppercase italic tracking-widest">Loading NFL data...</h2>
        </div>
      </div>
    );
  }

  return (
    <div classname="min-h-screen bg-[#0a0b0d] text-white selection:bg-nfl-green/30">
      <div classname="max-w-4xl mx-auto px-4 py-8">
        {gameState && categoryInfo ? (
          <>
            {/* Header */}
            <header classname="flex justify-between items-end mb-12 border-b border-white/5 pb-8">
              <div classname="flex items-center gap-6">
                <div classname="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center border border-white/10 shadow-inner overflow-hidden">
                  <img src="https://upload.wikimedia.org/wikipedia/en/a/a2/National_Football_League_logo.svg" alt="NFL" classname="w-10 h-10 object-contain" referrerpolicy="no-referrer"/>
                </div>
                <div>
                  <h2 classname="text-[10px] font-mono font-bold tracking-[0.3em] text-white/30 uppercase mb-2">{categoryInfo.sub}</h2>
                  <h1 classname="text-6xl font-display font-black tracking-tighter text-white drop-shadow-sm">
                    {getStatAbbr(gameState.category)}
                  </h1>
                </div>
              </div>
              <div classname="flex gap-16 text-right">
                <div classname="group">
                  <h2 classname="text-[10px] font-mono font-bold tracking-[0.3em] text-white/30 uppercase mb-2 group-hover:text-nfl-green transition-colors">Total Score</h2>
                  <p classname="text-5xl font-display font-black text-nfl-green tabular-nums">{gameState.totalScore}</p>
                </div>
                <div>
                  <h2 classname="text-[10px] font-mono font-bold tracking-[0.3em] text-white/30 uppercase mb-2">Guesses</h2>
                  <p classname="text-5xl font-display font-black text-white/90 tabular-nums">{gameState.totalGuesses}</p>
                </div>
              </div>
            </header>

            {/* Rows */}
            <div classname="space-y-4">
              {gameState.rows.map((row) => {
                const pick = gameState.picks[row.id];
                const isExpanded = expandedRows[row.id];
                const percentile = pick ? getPercentile(pick, row, gameState.category) : 0;
                const team = pick ? TEAMS.find(t => t.id === pick.team) : null;

                return (
                  <div key="{row.id}" classname="group">
                    <div classname="grid grid-cols-[80px_100px_160px_1fr] items-center gap-6 bg-white/[0.02] p-5 rounded-2xl border border-white/5 hover:border-white/10 hover:bg-white/[0.04] transition-all duration-300 shadow-sm">
                      {/* Col 1: Scope */}
                      <div classname="flex flex-col items-center gap-2">
                        <div classname="relative w-16 h-16 flex items-center justify-center bg-black/40 rounded-xl border border-white/5 shadow-inner overflow-hidden">
                          {row.scope.type === 'Division' ? (
                            <div classname="grid grid-cols-2 gap-1.5 p-2">
                              {row.scope.logos.map((logo, i) => (
                                <img key="{i}" src="{logo}" alt="team" classname="w-5 h-5 object-contain" referrerpolicy="no-referrer"/>
                              ))}
                            </div>
                          ) : (
                            <img src="{row.scope.logos[0]}" alt="{row.scope.value}" classname="w-12 h-12 object-contain" referrerpolicy="no-referrer"/>
                          )}
                        </div>
                        {row.scope.type === 'Conference' && (
                          <span classname="text-[10px] font-mono font-bold text-white/40 uppercase tracking-widest">{row.scope.value}</span>
                        )}
                      </div>

                      {/* Col 2: Year Range */}
                      <div classname="text-center border-x border-white/5 px-4">
                        <p classname="text-2xl font-display font-black leading-none tracking-tight text-white/90">
                          {row.yearRange.start === row.yearRange.end ? (
                            row.yearRange.start
                          ) : (
                            <div classname="flex flex-col items-center">
                              <span>{row.yearRange.start}</span>
                              <span classname="text-[9px] font-mono font-bold text-white/20 uppercase tracking-[0.3em] my-1">to</span>
                              <span>{row.yearRange.end}</span>
                            </div>
                          )}
                        </p>
                      </div>

                      {/* Col 3: Qualifier */}
                      <div classname="pl-2">
                        {row.qualifier ? (
                          <div classname="flex flex-col items-start">
                            <span classname="text-[9px] font-mono font-bold text-nfl-green uppercase tracking-[0.2em] mb-1">{row.qualifier.type}</span>
                            <span classname="text-xl font-display font-black leading-tight mb-1.5 text-white/90">{row.qualifier.value}</span>
                            <span classname="{`text-[9px]" font-mono="" font-bold="" px-2="" py-0.5="" rounded="" border="" uppercase="" tracking-widest="" ${row.qualifier.scope="==" 'same="" season'="" ?="" 'border-white="" 10="" text-white="" 40'="" :="" 'border-nfl-gold="" 30="" text-nfl-gold="" bg-nfl-gold="" 5'}`}="">
                              {row.qualifier.scope}
                            </span>
                          </div>
                        ) : (
                          <div classname="flex flex-col items-start opacity-20">
                            <span classname="text-[9px] font-mono font-bold uppercase tracking-[0.2em] mb-1">Constraint</span>
                            <span classname="text-xl font-display font-black leading-tight">None</span>
                          </div>
                        )}
                      </div>

                      {/* Col 4: Action / Result */}
                      <div classname="relative">
                        {!pick ? (
                          <button onclick="{()" ==""> setActiveSearchRow(row.id)}
                            className="w-full py-5 bg-white/[0.03] hover:bg-nfl-green/10 text-white/40 hover:text-nfl-green rounded-xl border border-white/5 hover:border-nfl-green/30 flex items-center justify-center gap-3 transition-all duration-300 group-hover:translate-x-1"
                          >
                            <plus size="{20}"/>
                            <span classname="font-mono font-bold uppercase tracking-[0.2em] text-xs">Draft Player</span>
                          </button>
                        ) : (
                          <motion.div initial="{{" opacity:="" 0,="" scale:="" 0.95="" }}="" animate="{{" opacity:="" 1,="" scale:="" 1="" }}="" classname="relative h-24 rounded-xl overflow-hidden flex items-center group/card shadow-lg" style="{{" background:="" `linear-gradient(165deg,="" ${team?.colors[0]="" ||="" '#1a1b1e'}="" 0%,="" ${team?.colors[1]="" ||="" '#0a0b0d'}="" 100%)`="" }}="">
                            {/* Percentile Tint */}
                            <div classname="{`absolute" inset-0="" opacity-40="" ${="" percentile="==" 100="" ?="" 'bg-nfl-gold'="" :="" percentile="">= 95 ? 'bg-nfl-green' :
                              percentile >= 75 ? 'bg-blue-500' :
                              percentile >= 50 ? 'bg-white/20' : 'bg-black/40'
                            }`} />

                            <div classname="relative flex items-center w-full px-4 gap-4">
                              <div classname="relative shrink-0">
                                {pick.headshot_url ? (
                                  <img src="{pick.headshot_url}" alt="{pick.player}" classname="w-16 h-16 rounded-full object-cover border-2 border-white/20 shadow-md" referrerpolicy="no-referrer"/>
                                ) : (
                                  <div classname="w-16 h-16 rounded-full flex items-center justify-center font-display font-black text-2xl border-2 border-white/20 shadow-md" style="{{" background:="" team?.colors[0]="" ||="" '#333'="" }}="">
                                    {pick.player.split(' ').map(n => n[0]).join('')}
                                  </div>
                                )}
                                <div classname="absolute -bottom-1 -right-1 w-7 h-7 bg-white rounded-full p-1 border-2 border-black shadow-sm">
                                  <img src="{getTeamLogo(pick.team)}" alt="{pick.team}" classname="w-full h-full object-contain" referrerpolicy="no-referrer"/>
                                </div>
                              </div>
                              
                              <div classname="flex-1 min-w-0">
                                <p classname="text-[10px] font-mono font-bold text-white/50 uppercase tracking-widest">{pick.player.split(' ')[0]}</p>
                                <p classname="text-xl font-display font-black leading-none text-white">{pick.player.split(' ').slice(1).join(' ')}</p>
                                <p classname="text-[10px] font-mono font-bold text-white/30 mt-1">{pick.year} • {pick.position}</p>
                              </div>
                              
                              <div classname="text-right flex flex-col items-end">
                                <p classname="text-2xl font-display font-black leading-none text-white">{getStatValue(pick, gameState.category)}</p>
                                <p classname="text-[9px] font-mono font-bold text-white/40 uppercase tracking-widest">{getStatAbbr(gameState.category)}</p>
                                <div classname="mt-1 px-1.5 py-0.5 bg-black/40 rounded text-[9px] font-mono font-bold text-nfl-gold border border-nfl-gold/20">
                                  {percentile}%
                                </div>
                              </div>
                              
                              <button onclick="{()" ==""> setExpandedRows(prev => ({ ...prev, [row.id]: !prev[row.id] }))}
                                className="p-1.5 hover:bg-white/10 rounded-lg transition-colors text-white/40 hover:text-white"
                              >
                                {isExpanded ? <chevronup size="{18}"/> : <chevrondown size="{18}"/>}
                              </button>
                            </div>
                          </motion.div>
                        )}
                      </div>
                    </div>

                    {/* Leaderboard */}
                    <animatepresence>
                      {isExpanded && pick && (
                        <motion.div initial="{{" height:="" 0,="" opacity:="" 0="" }}="" animate="{{" height:="" 'auto',="" opacity:="" 1="" }}="" exit="{{" height:="" 0,="" opacity:="" 0="" }}="" classname="overflow-hidden">
                          <div classname="mt-2 bg-white/[0.02] rounded-2xl p-6 border border-white/5 shadow-inner">
                            <div classname="flex justify-between items-center mb-6 pb-4 border-b border-white/5">
                              <div classname="flex gap-6 text-[10px] font-mono font-bold text-white/20 uppercase tracking-[0.2em]">
                                <div classname="flex items-center gap-2">
                                  <span classname="text-nfl-green">SCOPE</span>
                                  <span classname="text-white/40">{row.scope.value}</span>
                                </div>
                                <div classname="flex items-center gap-2">
                                  <span classname="text-nfl-green">WINDOW</span>
                                  <span classname="text-white/40">{row.yearRange.start === row.yearRange.end ? row.yearRange.start : `${row.yearRange.start}-${row.yearRange.end}`}</span>
                                </div>
                                <div classname="flex items-center gap-2">
                                  <span classname="text-nfl-green">QUAL</span>
                                  <span classname="text-white/40">{row.qualifier?.value || 'NONE'}</span>
                                </div>
                              </div>
                            </div>
                            <table classname="w-full text-left text-sm">
                              <thead>
                                <tr classname="text-[10px] font-mono font-bold text-white/20 uppercase tracking-widest">
                                  <th classname="pb-4 w-12">#</th>
                                  <th classname="pb-4">Player</th>
                                  <th classname="pb-4">Year</th>
                                  <th classname="pb-4">Team</th>
                                  <th classname="pb-4 text-right">Value</th>
                                </tr>
                              </thead>
                              <tbody classname="font-mono">
                                {getTop5(row, gameState.category).map((p, idx) => (
                                  <tr key="{idx}" classname="{`border-t" border-white="" [0.03]="" transition-colors="" hover:bg-white="" [0.01]="" ${p.player="==" pick.player="" &&="" p.year="==" pick.year="" ?="" 'text-nfl-gold="" bg-nfl-gold="" 5'="" :="" 'text-white="" 60'}`}="">
                                    <td classname="py-3 font-bold">{idx + 1}</td>
                                    <td classname="py-3 font-sans font-black text-white/90">{p.player}</td>
                                    <td classname="py-3 text-white/30">{p.year}</td>
                                    <td classname="py-3">
                                      <div classname="flex items-center gap-2">
                                        <img src="{getTeamLogo(p.team)}" alt="{p.team}" classname="w-4 h-4 object-contain opacity-60" referrerpolicy="no-referrer"/>
                                        <span classname="text-white/30">{p.team}</span>
                                      </div>
                                    </td>
                                    <td classname="py-3 text-right font-black text-white/90">{getStatValue(p, gameState.category)}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>

            {/* Game Over Screen */}
            {Object.values(gameState.picks).every(p => p !== null) && (
              <motion.div initial="{{" opacity:="" 0,="" y:="" 40="" }}="" animate="{{" opacity:="" 1,="" y:="" 0="" }}="" classname="mt-20 p-12 bg-white/[0.02] rounded-[3rem] border border-white/5 text-center relative overflow-hidden shadow-2xl">
                <div classname="absolute inset-0 bg-nfl-green/5 blur-3xl -z-10"/>
                <div classname="w-24 h-24 bg-nfl-gold/10 rounded-full flex items-center justify-center mx-auto mb-8 border border-nfl-gold/20 shadow-[0_0_30px_rgba(215,162,42,0.1)]">
                  <trophy classname="text-nfl-gold" size="{48}"/>
                </div>
                <h2 classname="text-[11px] font-mono font-bold text-nfl-green uppercase tracking-[0.5em] mb-4">Mission Complete</h2>
                <h3 classname="text-5xl font-display font-black mb-4 tracking-tighter italic uppercase">Lineup finalized</h3>
                <p classname="text-white/40 font-mono text-sm mb-10 max-w-md mx-auto leading-relaxed">
                  Round analysis: <span classname="text-white">{gameState.totalScore}</span> {gameState.category} accumulated across <span classname="text-white">{gameState.totalGuesses}</span> drafts.
                </p>
                <div classname="flex flex-col sm:flex-row gap-4 justify-center">
                  <button onclick="{()" ==""> setIsConfigOpen(true)}
                    className="px-12 py-5 bg-nfl-green text-nfl-dark font-display font-black rounded-2xl uppercase tracking-[0.2em] hover:scale-105 transition-all shadow-lg shadow-nfl-green/20"
                  >
                    Play Again
                  </button>
                  <button onclick="{()" ==""> {
                      const picks = Object.values(gameState.picks) as (PlayerSeason | null)[];
                      const csv = picks.map(p => {
                        return p ? `${p.player} (${p.year})` : '';
                      }).filter(Boolean).join(', ');
                      navigator.clipboard.writeText(`I scored ${gameState.totalScore} in NFL Stat Lineup! My lineup: ${csv}`);
                      alert("Score copied to clipboard!");
                    }}
                    className="px-12 py-5 bg-white/5 hover:bg-white/10 text-white font-mono font-bold rounded-2xl uppercase tracking-[0.2em] transition-all border border-white/5"
                  >
                    Share Score
                  </button>
                </div>
              </motion.div>
            )}
          </>
        ) : (
          <div classname="h-[60vh] flex flex-col items-center justify-center text-center opacity-20">
            <trophy size="{64}" classname="mb-6"/>
            <h2 classname="text-xl font-display font-black uppercase tracking-widest">Ready to Draft</h2>
            <p classname="font-mono text-xs mt-2">Configure your game to begin</p>
          </div>
        )}

        <div classname="mt-16 flex flex-col items-center gap-4">
          <button onclick="{()" ==""> setIsConfigOpen(true)}
            className="group flex items-center gap-3 px-10 py-4 bg-white/[0.03] hover:bg-white/[0.06] text-white/60 hover:text-white font-mono font-bold rounded-2xl uppercase tracking-[0.3em] transition-all border border-white/5 hover:border-white/20 shadow-lg"
          >
            <settings size="{18}" classname="group-hover:rotate-90 transition-transform duration-500"/>
            New Game
          </button>
          <p classname="text-[10px] font-mono text-white/10 uppercase tracking-widest">NFL Stat Lineup v2.0 • 1999-2024 Dataset</p>
        </div>
      </div>

      {/* Config Modal */}
        <animatepresence>
          {isConfigOpen && (
            <div classname="fixed inset-0 z-[100] flex items-center justify-center p-4">
              <motion.div initial="{{" opacity:="" 0="" }}="" animate="{{" opacity:="" 1="" }}="" exit="{{" opacity:="" 0="" }}="" classname="absolute inset-0 bg-black/90 backdrop-blur-xl"/>
              <motion.div initial="{{" scale:="" 0.95,="" opacity:="" 0,="" y:="" 20="" }}="" animate="{{" scale:="" 1,="" opacity:="" 1,="" y:="" 0="" }}="" exit="{{" scale:="" 0.95,="" opacity:="" 0,="" y:="" 20="" }}="" classname="relative w-full max-w-2xl bg-[#121418] rounded-[2.5rem] border border-white/10 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
                {/* Modal Header */}
                <div classname="p-8 pb-6 border-b border-white/5 flex justify-between items-start">
                  <div>
                    <h2 classname="text-[10px] font-mono font-bold text-nfl-green uppercase tracking-[0.4em] mb-2">Game Setup</h2>
                    <h3 classname="text-4xl font-display font-black tracking-tighter">Configure Round</h3>
                  </div>
                  <button onclick="{()" ==""> gameState && setIsConfigOpen(false)} 
                    className={`p-3 rounded-2xl hover:bg-white/5 transition-colors text-white/20 hover:text-white ${!gameState ? 'hidden' : ''}`}
                  >
                    <x size="{24}"/>
                  </button>
                </div>

                <div classname="flex-1 overflow-y-auto p-8 space-y-10 custom-scrollbar">
                  {/* Year Range Slider */}
                  <section>
                    <div classname="flex justify-between items-end mb-6">
                      <h4 classname="text-[11px] font-mono font-bold text-white/30 uppercase tracking-[0.2em]">Year Range</h4>
                      <div classname="px-4 py-1.5 bg-nfl-green/10 rounded-full border border-nfl-green/20">
                        <span classname="text-lg font-display font-black text-nfl-green">{config.yearRange.start} — {config.yearRange.end}</span>
                      </div>
                    </div>
                    <div classname="px-2 pt-4 pb-8">
                      <rangeslider min="{1999}" max="{2024}" value="{config.yearRange}" onchange="{(val)" ==""> setConfig(prev => ({ ...prev, yearRange: val }))} 
                      />
                    </div>
                  </section>

                  {/* Stat Categories */}
                  <section>
                    <div classname="flex justify-between items-center mb-6">
                      <h4 classname="text-[11px] font-mono font-bold text-white/30 uppercase tracking-[0.2em]">Stat Topics</h4>
                      <div classname="flex gap-4">
                        <button onclick="{()" ==""> setConfig(prev => ({ ...prev, categories: STAT_CATEGORIES.map(c => c.name) }))}
                          className="text-[10px] font-mono font-bold text-nfl-green/60 hover:text-nfl-green uppercase tracking-widest transition-colors"
                        >
                          Select All
                        </button>
                        <button onclick="{()" ==""> setConfig(prev => ({ ...prev, categories: [] }))}
                          className="text-[10px] font-mono font-bold text-white/20 hover:text-white/40 uppercase tracking-widest transition-colors"
                        >
                          Clear
                        </button>
                      </div>
                    </div>
                    <div classname="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {STAT_CATEGORIES.map(cat => (
                        <checkbox key="{cat.name}" label="{cat.name}" checked="{config.categories.includes(cat.name)}" onchange="{(checked)" ==""> {
                            setConfig(prev => ({
                              ...prev,
                              categories: checked 
                                ? [...prev.categories, cat.name]
                                : prev.categories.filter(c => c !== cat.name)
                            }));
                          }}
                        />
                      ))}
                    </div>
                  </section>

                  {/* Qualifiers */}
                  <section>
                    <div classname="flex justify-between items-center mb-6">
                      <h4 classname="text-[11px] font-mono font-bold text-white/30 uppercase tracking-[0.2em]">Row Constraints</h4>
                      <div classname="flex gap-4">
                        <button onclick="{()" ==""> setConfig(prev => ({ ...prev, qualifiers: QUALIFIERS.map(q => q.type) }))}
                          className="text-[10px] font-mono font-bold text-nfl-green/60 hover:text-nfl-green uppercase tracking-widest transition-colors"
                        >
                          Select All
                        </button>
                        <button onclick="{()" ==""> setConfig(prev => ({ ...prev, qualifiers: [] }))}
                          className="text-[10px] font-mono font-bold text-white/20 hover:text-white/40 uppercase tracking-widest transition-colors"
                        >
                          Clear
                        </button>
                      </div>
                    </div>
                    <div classname="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {QUALIFIERS.map(q => (
                        <checkbox key="{q.type}" label="{q.type}" checked="{config.qualifiers.includes(q.type)}" onchange="{(checked)" ==""> {
                            setConfig(prev => ({
                              ...prev,
                              qualifiers: checked 
                                ? [...prev.qualifiers, q.type]
                                : prev.qualifiers.filter(type => type !== q.type)
                            }));
                          }}
                        />
                      ))}
                    </div>
                  </section>
                </div>

                {/* Modal Footer */}
                <div classname="p-8 bg-black/40 border-t border-white/5 flex gap-4">
                  <button onclick="{()" ==""> setConfig(DEFAULT_CONFIG)}
                    className="flex-1 py-4 bg-white/5 hover:bg-white/10 text-white/40 hover:text-white font-mono font-bold rounded-2xl uppercase tracking-[0.2em] transition-all border border-white/5 flex items-center justify-center gap-2"
                  >
                    <rotateccw size="{16}"/>
                    Reset Default
                  </button>
                  <button disabled="{config.categories.length" =="=" 0}="" onclick="{()" ==""> startNewGame()}
                    className="flex-[2] py-4 bg-nfl-green hover:bg-nfl-green/90 disabled:opacity-50 disabled:cursor-not-allowed text-nfl-dark font-display font-black rounded-2xl uppercase tracking-[0.2em] transition-all shadow-lg shadow-nfl-green/20 flex items-center justify-center gap-2"
                  >
                    Start Game
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Search Modal */}
      <animatepresence>
        {activeSearchRow && (
          <div classname="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial="{{" opacity:="" 0="" }}="" animate="{{" opacity:="" 1="" }}="" exit="{{" opacity:="" 0="" }}="" onclick="{()" ==""> setActiveSearchRow(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div initial="{{" scale:="" 0.9,="" opacity:="" 0,="" y:="" 20="" }}="" animate="{{" scale:="" 1,="" opacity:="" 1,="" y:="" 0="" }}="" exit="{{" scale:="" 0.9,="" opacity:="" 0,="" y:="" 20="" }}="" classname="relative w-full max-w-lg bg-[#121418] rounded-[2rem] border border-white/10 shadow-2xl overflow-hidden">
              <div classname="p-6 border-b border-white/5 flex items-center gap-4 bg-black/20">
                <search classname="text-nfl-green" size="{20}"/>
                <input autofocus="" type="text" placeholder="Search NFL players..." value="{searchQuery}" onchange="{(e)" ==""> setSearchQuery(e.target.value)}
                  className="flex-1 bg-transparent border-none outline-none text-xl font-display font-bold placeholder:text-white/10"
                />
                <button onclick="{()" ==""> setActiveSearchRow(null)} className="p-2 hover:bg-white/5 rounded-xl transition-colors text-white/20 hover:text-white">
                  <x size="{20}"/>
                </button>
              </div>
              
              <div classname="max-h-[450px] overflow-y-auto p-3 custom-scrollbar">
                {error && (
                  <motion.div initial="{{" opacity:="" 0,="" x:="" -10="" }}="" animate="{{" opacity:="" 1,="" x:="" 0="" }}="" classname="m-2 p-4 bg-red-500/10 text-red-400 rounded-xl text-xs font-mono font-bold flex items-center gap-4 border border-red-500/20">
                    <div classname="bg-red-500 text-white rounded px-2 py-0.5 text-[9px] font-black uppercase shrink-0">Flagged</div>
                    <span>{error}</span>
                  </motion.div>
                )}
                
                {filteredPlayers.length > 0 ? (
                  <div classname="space-y-1">
                    {filteredPlayers.map((player) => (
                      <button key="{player.name}" onclick="{()" ==""> handlePlayerSelect(player.name)}
                        className="w-full text-left p-4 hover:bg-white/[0.03] rounded-xl transition-all flex items-center justify-between group border border-transparent hover:border-white/5"
                      >
                        <div classname="flex flex-col">
                          <span classname="text-lg font-display font-black text-white/90 group-hover:text-white transition-colors">{player.name}</span>
                          <span classname="text-[10px] text-white/20 font-mono font-bold uppercase tracking-widest">{player.years}</span>
                        </div>
                        <div classname="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all">
                          <plus size="{16}" classname="text-nfl-green"/>
                        </div>
                      </button>
                    ))}
                  </div>
                ) : searchQuery.length >= 2 ? (
                  <div classname="p-12 text-center">
                    <p classname="text-xs font-mono font-bold text-white/10 uppercase tracking-[0.2em]">No matches found</p>
                  </div>
                ) : (
                  <div classname="p-12 text-center">
                    <p classname="text-xs font-mono font-bold text-white/10 uppercase tracking-[0.2em]">Enter player name</p>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Game Over Screen */}
      {gameState && Object.values(gameState.picks).every(p => p !== null) && (
        <motion.div initial="{{" opacity:="" 0,="" y:="" 40="" }}="" animate="{{" opacity:="" 1,="" y:="" 0="" }}="" classname="mt-20 p-12 bg-white/[0.02] rounded-[3rem] border border-white/5 text-center relative overflow-hidden shadow-2xl">
          <div classname="absolute inset-0 bg-nfl-green/5 blur-3xl -z-10"/>
          <div classname="w-24 h-24 bg-nfl-gold/10 rounded-full flex items-center justify-center mx-auto mb-8 border border-nfl-gold/20 shadow-[0_0_30px_rgba(215,162,42,0.1)]">
            <trophy classname="text-nfl-gold" size="{48}"/>
          </div>
          <h2 classname="text-[11px] font-mono font-bold text-nfl-green uppercase tracking-[0.5em] mb-4">Mission Complete</h2>
          <h3 classname="text-5xl font-display font-black mb-4 tracking-tighter italic uppercase">Lineup finalized</h3>
          <p classname="text-white/40 font-mono text-sm mb-10 max-w-md mx-auto leading-relaxed">
            Round analysis: <span classname="text-white">{gameState.totalScore}</span> {gameState.category} accumulated across <span classname="text-white">{gameState.totalGuesses}</span> drafts.
          </p>
          <div classname="flex flex-col sm:flex-row gap-4 justify-center">
            <button onclick="{()" ==""> setIsConfigOpen(true)}
              className="px-12 py-5 bg-nfl-green text-nfl-dark font-display font-black rounded-2xl uppercase tracking-[0.2em] hover:scale-105 transition-all shadow-lg shadow-nfl-green/20"
            >
              Play Again
            </button>
            <button onclick="{()" ==""> {
                const picks = Object.values(gameState.picks) as (PlayerSeason | null)[];
                const csv = picks.map(p => {
                  return p ? `${p.player} (${p.year})` : '';
                }).filter(Boolean).join(', ');
                navigator.clipboard.writeText(`I scored ${gameState.totalScore} in NFL Stat Lineup! My lineup: ${csv}`);
                alert("Score copied to clipboard!");
              }}
              className="px-12 py-5 bg-white/5 hover:bg-white/10 text-white font-mono font-bold rounded-2xl uppercase tracking-[0.2em] transition-all border border-white/5"
            >
              Share Score
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
