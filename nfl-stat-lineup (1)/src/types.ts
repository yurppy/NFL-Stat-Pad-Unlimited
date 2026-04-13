export type Position = 'QB' | 'RB' | 'WR' | 'TE';

export interface PlayerSeason {
  player: string;
  year: number;
  team: string;
  conference: 'AFC' | 'NFC';
  division: string;
  position: Position;
  draft_round: number | 'Undrafted';
  pro_bowl_season: boolean;
  all_pro_season: boolean;
  all_pro_career: boolean;
  super_bowl_winner_season: boolean;
  
  // Stats
  passing_yards: number;
  passing_tds: number;
  interceptions_thrown: number;
  completions: number;
  passer_rating: number;
  rushing_yards: number;
  rushing_tds: number;
  carries: number;
  receptions: number;
  receiving_yards: number;
  receiving_tds: number;
  targets: number;
  scrimmage_yards: number;
  rush_rec_tds: number;
  fantasy_points_ppr: number;
}

export type StatCategory = 
  | 'Passing Yards' | 'Passing TDs' | 'Passer Rating' | 'Completions' | 'Interceptions Thrown'
  | 'Rushing Yards' | 'Rushing TDs' | 'Carries' | 'Yards Per Carry'
  | 'Receiving Yards' | 'Receiving TDs' | 'Receptions' | 'Targets'
  | 'Scrimmage Yards' | 'Rush & Rec TDs' | 'Fantasy Points PPR';

export interface RowConstraint {
  id: string;
  scope: {
    type: 'NFL' | 'Conference' | 'Division' | 'Team';
    value: string;
    logos: string[];
  };
  yearRange: {
    start: number;
    end: number;
  };
  qualifier?: {
    type: 'POSITION' | 'WON SUPER BOWL' | 'NEVER WON SUPER BOWL';
    value: string;
    scope: 'SAME SEASON' | 'ANYTIME IN CAREER';
  };
}

export interface GameConfig {
  categories: string[];
  qualifiers: string[];
  yearRange: { start: number; end: number };
}

export interface GameState {
  category: StatCategory;
  rows: RowConstraint[];
  picks: Record<string, playerseason="" |="" null="">;
  totalScore: number;
  totalGuesses: number;
  config: GameConfig;
}
