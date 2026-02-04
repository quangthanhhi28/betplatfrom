// Mock matches database
const matches = [
  {
    id: 1,
    league: 'Premier League',
    homeTeam: 'Manchester United',
    awayTeam: 'Liverpool',
    homeTeamLogo: '🔴',
    awayTeamLogo: '🔵',
    status: 'live',
    homeScore: 2,
    awayScore: 1,
    startTime: new Date(Date.now() - 30 * 60000),
    odds: {
      home: 2.10,
      draw: 3.20,
      away: 3.50
    }
  },
  {
    id: 2,
    league: 'La Liga',
    homeTeam: 'Real Madrid',
    awayTeam: 'Barcelona',
    homeTeamLogo: '⚪',
    awayTeamLogo: '🔵',
    status: 'scheduled',
    homeScore: null,
    awayScore: null,
    startTime: new Date(Date.now() + 2 * 60 * 60000),
    odds: {
      home: 1.95,
      draw: 3.40,
      away: 3.80
    }
  },
  {
    id: 3,
    league: 'Champions League',
    homeTeam: 'Bayern Munich',
    awayTeam: 'Paris Saint-Germain',
    homeTeamLogo: '⚪',
    awayTeamLogo: '🔵',
    status: 'finished',
    homeScore: 2,
    awayScore: 2,
    startTime: new Date(Date.now() - 2 * 60 * 60000),
    odds: {
      home: 2.15,
      draw: 3.10,
      away: 3.60
    }
  }
];

module.exports = matches;
