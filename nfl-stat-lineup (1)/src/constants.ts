export const getTeamLogo = (teamId: string) => {
  const id = teamId.toLowerCase();
  return `https://a.espncdn.com/i/teamlogos/nfl/500/${id}.png`;
};

export const TEAMS = [
  { id: 'ARI', name: 'Cardinals', city: 'Arizona', conference: 'NFC', division: 'NFC West', colors: ['#97233F', '#000000'] },
  { id: 'ATL', name: 'Falcons', city: 'Atlanta', conference: 'NFC', division: 'NFC South', colors: ['#A71930', '#000000'] },
  { id: 'BAL', name: 'Ravens', city: 'Baltimore', conference: 'AFC', division: 'AFC North', colors: ['#241773', '#000000'] },
  { id: 'BUF', name: 'Bills', city: 'Buffalo', conference: 'AFC', division: 'AFC East', colors: ['#00338D', '#C60C30'] },
  { id: 'CAR', name: 'Panthers', city: 'Carolina', conference: 'NFC', division: 'NFC South', colors: ['#0085CA', '#101820'] },
  { id: 'CHI', name: 'Bears', city: 'Chicago', conference: 'NFC', division: 'NFC North', colors: ['#0B162A', '#C83803'] },
  { id: 'CIN', name: 'Bengals', city: 'Cincinnati', conference: 'AFC', division: 'AFC North', colors: ['#FB4F14', '#000000'] },
  { id: 'CLE', name: 'Browns', city: 'Cleveland', conference: 'AFC', division: 'AFC North', colors: ['#311D00', '#FF3C00'] },
  { id: 'DAL', name: 'Cowboys', city: 'Dallas', conference: 'NFC', division: 'NFC East', colors: ['#003594', '#869397'] },
  { id: 'DEN', name: 'Broncos', city: 'Denver', conference: 'AFC', division: 'AFC West', colors: ['#FB4F14', '#002244'] },
  { id: 'DET', name: 'Lions', city: 'Detroit', conference: 'NFC', division: 'NFC North', colors: ['#0076B6', '#B0B7BC'] },
  { id: 'GB', name: 'Packers', city: 'Green Bay', conference: 'NFC', division: 'NFC North', colors: ['#203731', '#FFB612'] },
  { id: 'HOU', name: 'Texans', city: 'Houston', conference: 'AFC', division: 'AFC South', colors: ['#03202F', '#A71930'] },
  { id: 'IND', name: 'Colts', city: 'Indianapolis', conference: 'AFC', division: 'AFC South', colors: ['#002C5F', '#A2AAAD'] },
  { id: 'JAX', name: 'Jaguars', city: 'Jacksonville', conference: 'AFC', division: 'AFC South', colors: ['#006778', '#D7A22A'] },
  { id: 'KC', name: 'Chiefs', city: 'Kansas City', conference: 'AFC', division: 'AFC West', colors: ['#E31837', '#FFB612'] },
  { id: 'LV', name: 'Raiders', city: 'Las Vegas', conference: 'AFC', division: 'AFC West', colors: ['#000000', '#A5ACAF'] },
  { id: 'LAC', name: 'Chargers', city: 'Los Angeles', conference: 'AFC', division: 'AFC West', colors: ['#0080C6', '#FFC20E'] },
  { id: 'LAR', name: 'Rams', city: 'Los Angeles', conference: 'NFC', division: 'NFC West', colors: ['#003594', '#FFA300'] },
  { id: 'MIA', name: 'Dolphins', city: 'Miami', conference: 'AFC', division: 'AFC East', colors: ['#008E97', '#FC4C02'] },
  { id: 'MIN', name: 'Vikings', city: 'Minnesota', conference: 'NFC', division: 'NFC North', colors: ['#4F2683', '#FFC62F'] },
  { id: 'NE', name: 'Patriots', city: 'New England', conference: 'AFC', division: 'AFC East', colors: ['#002244', '#C60C30'] },
  { id: 'NO', name: 'Saints', city: 'New Orleans', conference: 'NFC', division: 'NFC South', colors: ['#D3BC8D', '#101820'] },
  { id: 'NYG', name: 'Giants', city: 'New York', conference: 'NFC', division: 'NFC East', colors: ['#0B2265', '#A71930'] },
  { id: 'NYJ', name: 'Jets', city: 'New York', conference: 'AFC', division: 'AFC East', colors: ['#125740', '#FFFFFF'] },
  { id: 'PHI', name: 'Eagles', city: 'Philadelphia', conference: 'NFC', division: 'NFC East', colors: ['#004C54', '#A5ACAF'] },
  { id: 'PIT', name: 'Steelers', city: 'Pittsburgh', conference: 'AFC', division: 'AFC North', colors: ['#FFB612', '#101820'] },
  { id: 'SF', name: '49ers', city: 'San Francisco', conference: 'NFC', division: 'NFC West', colors: ['#AA0000', '#B3995D'] },
  { id: 'SEA', name: 'Seahawks', city: 'Seattle', conference: 'NFC', division: 'NFC West', colors: ['#002244', '#69BE28'] },
  { id: 'TB', name: 'Buccaneers', city: 'Tampa Bay', conference: 'NFC', division: 'NFC South', colors: ['#D50A0A', '#34302B'] },
  { id: 'TEN', name: 'Titans', city: 'Tennessee', conference: 'AFC', division: 'AFC South', colors: ['#0C2340', '#4B92DB'] },
  { id: 'WAS', name: 'Commanders', city: 'Washington', conference: 'NFC', division: 'NFC East', colors: ['#5A1414', '#FFB612'] },
];

export const DIVISIONS = [
  'AFC East', 'AFC North', 'AFC South', 'AFC West',
  'NFC East', 'NFC North', 'NFC South', 'NFC West'
];

export const CONFERENCES = ['AFC', 'NFC'];

export const NEVER_WON_SB = ['ARI', 'ATL', 'BUF', 'CAR', 'CIN', 'CLE', 'DET', 'HOU', 'JAX', 'LAC', 'MIN', 'TEN'];

export const SB_WINNERS: Record<number, string=""> = {
  1998: 'DEN',
  1999: 'LAR', // St. Louis Rams
  2000: 'BAL',
  2001: 'NE',
  2002: 'TB',
  2003: 'NE',
  2004: 'NE',
  2005: 'PIT',
  2006: 'IND',
  2007: 'NYG',
  2008: 'PIT',
  2009: 'NO',
  2010: 'GB',
  2011: 'NYG',
  2012: 'BAL',
  2013: 'SEA',
  2014: 'NE',
  2015: 'DEN',
  2016: 'NE',
  2017: 'PHI',
  2018: 'NE',
  2019: 'KC',
  2020: 'TB',
  2021: 'LAR',
  2022: 'KC',
  2023: 'KC'
};

export const STAT_CATEGORIES = [
  { name: 'Passing Yards', short: 'YDS', sub: 'CATEGORY (PASSING)' },
  { name: 'Passing TDs', short: 'TDs', sub: 'CATEGORY (PASSING)' },
  { name: 'Rushing Yards', short: 'YDS', sub: 'CATEGORY (RUSHING)' },
  { name: 'Rushing TDs', short: 'TDs', sub: 'CATEGORY (RUSHING)' },
  { name: 'Receiving Yards', short: 'YDS', sub: 'CATEGORY (RECEIVING)' },
  { name: 'Receiving TDs', short: 'TDs', sub: 'CATEGORY (RECEIVING)' },
  { name: 'Receptions', short: 'REC', sub: 'CATEGORY (RECEIVING)' },
  { name: 'Scrimmage Yards', short: 'YDS', sub: 'CATEGORY (COMBINED)' },
  { name: 'Rush & Rec TDs', short: 'TDs', sub: 'CATEGORY (COMBINED)' },
  { name: 'Fantasy Points PPR', short: 'FPTS', sub: 'CATEGORY (FANTASY)' },
];

export const QUALIFIERS = [
  { type: 'POSITION', values: ['QB', 'RB', 'WR', 'TE', 'Non-QB'], scope: 'SAME SEASON' },
  { type: 'WON SUPER BOWL', values: ['SUPER BOWL'], scope: 'SAME SEASON' },
  { type: 'NEVER WON SUPER BOWL', values: ['NO RING'], scope: 'ANYTIME IN CAREER' },
];
