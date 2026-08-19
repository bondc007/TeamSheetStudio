export type Player = {
  number: number;
  name: string;
  captain?: boolean;
  photo?: string;
};

export type TeamSheetData = {
  teamName: string;
  competition: string;
  fixtureLabel: string;
  versusLabel: string;
  announcementLabel: string;
  introTitle: string;
  introTitleAccent: string;
  lineupTitle: string;
  lineupKicker: string;
  substitutesLabel: string;
  captainLabel: string;
  secondary: string;
  accent: string;
  redTeamName: string;
  whiteTeamName: string;
  redTeamColor: string;
  whiteTeamColor: string;
  redPlayers: Player[];
  whitePlayers: Player[];
  substitutes: string[];
};

export const teamSheetData: TeamSheetData = {
  teamName: 'WEDNESDAY FOOTBALL',
  competition: 'CASUAL GAME',
  fixtureLabel: 'THIS WEEK',
  versusLabel: 'vs',
  announcementLabel: 'TEAM ANNOUNCEMENT',
  introTitle: "THIS WEEK'S",
  introTitleAccent: 'TEAMS',
  lineupTitle: 'TEAMS',
  lineupKicker: 'RED vs WHITE',
  substitutesLabel: 'SUBSTITUTES',
  captainLabel: 'CAP',
  secondary: '#090a0d',
  accent: '#f5df4d',
  redTeamName: 'RED TEAM',
  whiteTeamName: 'WHITE TEAM',
  redTeamColor: '#d71920',
  whiteTeamColor: '#f3f2ed',
  redPlayers: [
    {number: 1, name: 'J. Morgan'},
    {number: 2, name: 'A. Reid'},
    {number: 3, name: 'M. Clarke'},
    {number: 4, name: 'S. Okafor'},
    {number: 5, name: 'L. Bennett'},
    {number: 6, name: 'D. Walsh'},
    {number: 7, name: 'T. Evans'},
    {number: 8, name: 'K. Santos'},
    {number: 9, name: 'R. Cole'},
    {number: 10, name: 'N. Mensah'},
    {number: 11, name: 'E. Price'},
  ],
  whitePlayers: [
    {number: 1, name: 'A. Taylor'},
    {number: 2, name: 'C. Wilson'},
    {number: 3, name: 'P. Singh'},
    {number: 4, name: 'J. Davies'},
    {number: 5, name: 'M. Brown'},
    {number: 6, name: 'O. Ahmed'},
    {number: 7, name: 'D. Lewis'},
    {number: 8, name: 'F. Martin'},
    {number: 9, name: 'S. Green'},
    {number: 10, name: 'H. Roberts'},
    {number: 11, name: 'B. Young'},
  ],
  substitutes: [],
};
