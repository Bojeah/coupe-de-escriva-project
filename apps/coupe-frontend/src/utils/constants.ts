import { Division, Sports } from "../store/interfaces/user.interface";
import type { SeasonProps } from "../store/interfaces/season.interface";

export enum SportsType {
  FOOTBALL = "football",
  BASKETBALL = "basketball",
  VOLLEYBALL = "volleyball",
}

// export const proxyAddress = "https://coupe-de-escriva-backend.onrender.com";
export const proxyAddress = "http://localhost:3000";

export const getVideoId = (link: string): string => {
  const regex =
    /(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]+)/;
  const match = link.match(regex);
  if (match) {
    return match[1];
  }
  return "";
};

export function formatDateWithoutTime(dateString: string | Date | undefined) {
  const dateObject = new Date(dateString ?? "");
  const formattedDate = dateObject.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  return formattedDate;
}

export interface VideoDetails {
  videoId: string;
  title: string;
  description: string;
  publishedAt: string;
  duration: string;
  tags: string[];
}

// Define type for the array of videos with details
export type VideosWithDetails = VideoDetails[];

export interface PostProps {
  _id: string;
  season: string;
  title?: string;
  image?: string;
  content?: string;
  author?: string;
  createdAt?: string;
}

export interface PictureProps {
  _id: string;
  season: string;
  sport: string;
  gameweek: GameWeek; 
  image: string;
  date: Date;
}


export enum FootballPosition {
  GOALKEEPER = "Goalkeeper",
  DEFENDER = "Defender",
  MIDFIELDER = "Midfielder",
  FORWARD = "Forward",
  // Add more positions as needed
}

export enum BasketballPosition {
  POINT_GUARD = "Point Guard",
  SHOOTING_GUARD = "Shooting Guard",
  SMALL_FORWARD = "Small Forward",
  POWER_FORWARD = "Power Forward",
  CENTER = "Center",
  // Add more positions as needed
}

export enum VolleyballPosition {
  SETTER = "Setter",
  OUTSIDE_HITTER = "Outside Hitter",
  MIDDLE_BLOCKER = "Middle Blocker",
  LIBERO = "Libero",
  OPPOSITE_HITTER = "Opposite Hitter",
  // Add more positions as needed
}

export enum PlayerRole {
  CAPTAIN = "Captain",
  COACH = "Coach",
  ASSISTANT_COACH = "Assistant Coach",
  ASSISTANT_CAPTAIN = "Assistant Captain",
  PLAYER = "Player",
  // Add more roles as needed
}

export interface PlayerProps {
  _id: string;
  firstname: string;
  lastname: string;
  playerNumber: number;
  season: SeasonProps;
  position: FootballPosition | BasketballPosition | VolleyballPosition;
  playerRole: PlayerRole;
  team: TeamsProps;
  stats?: Record<string, number>;
  profileImage?: string;
}

export const groupPlayersByPosition = (players: PlayerProps[]) => {
  const groupedPlayers: { position: string; players: PlayerProps[] }[] = [];

  players.forEach((player) => {
    const existingPositionIndex = groupedPlayers.findIndex(
      (groupedPlayer) => groupedPlayer.position === player.position
    );

    if (existingPositionIndex !== -1) {
      groupedPlayers[existingPositionIndex].players.push(player);
    } else {
      groupedPlayers.push({ position: player.position, players: [player] });
    }
  });

  return groupedPlayers;
};

export interface TeamsProps {
  _id: string;
  name: string;
  sport: Sports;
  division: Division;
}

export const teamsList = [
  {
    title: "Blue Jays",
    logo: "/assets/images/blue-jays-logo.svg",
    label: "blue-jays",
    color: "#3F9CEC",
    textColor: "white",
    backgroundBanner: "/assets/images/blue-jays-background.png",
    players: [
      { playerNumber: 16, firstname: "Francis", lastname: "Okocha-Ojeah" },
      { playerNumber: 16, firstname: "Francis", lastname: "Okocha-Ojeah" },
      { playerNumber: 16, firstname: "Francis", lastname: "Okocha-Ojeah" },
      { playerNumber: 16, firstname: "Francis", lastname: "Okocha-Ojeah" },
      { playerNumber: 16, firstname: "Francis", lastname: "Okocha-Ojeah" },
      { playerNumber: 16, firstname: "Francis", lastname: "Okocha-Ojeah" },
      { playerNumber: 16, firstname: "Francis", lastname: "Okocha-Ojeah" },
      { playerNumber: 16, firstname: "Francis", lastname: "Okocha-Ojeah" },
      { playerNumber: 16, firstname: "Francis", lastname: "Okocha-Ojeah" },
      { playerNumber: 16, firstname: "Francis", lastname: "Okocha-Ojeah" },
      { playerNumber: 16, firstname: "Francis", lastname: "Okocha-Ojeah" },
      { playerNumber: 16, firstname: "Francis", lastname: "Okocha-Ojeah" },
      { playerNumber: 16, firstname: "Francis", lastname: "Okocha-Ojeah" },
      { playerNumber: 16, firstname: "Francis", lastname: "Okocha-Ojeah" },
      { playerNumber: 16, firstname: "Francis", lastname: "Okocha-Ojeah" },
      { playerNumber: 16, firstname: "Francis", lastname: "Okocha-Ojeah" },
    ],
  },
  {
    title: "Cirok",
    logo: "/assets/images/cirok-logo.svg",
    label: "cirok",
    color: "white",
    textColor: "black",
    backgroundBanner: "/assets/images/cirok-background.png",
    players: [],
  },
  {
    title: "Madiba",
    logo: "/assets/images/madiba-logo.svg",
    label: "madiba",
    color: "black",
    textColor: "white",
    backgroundBanner: "/assets/images/madiba-background.png",
    players: [],
  },
  {
    title: "TSG Walkers",
    logo: "/assets/images/tsg-walkers-logo.svg",
    label: "tsg-walkers",
    color: "#AA0F0D",
    textColor: "white",
    backgroundBanner: "/assets/images/tsg-background.png",
    players: [],
  },
];

// // Enums for football positions
// export enum FootballPosition {
//   Goalkeeper = 'GK',
//   RightBack = 'RB',
//   LeftBack = 'LB',
//   CenterBack = 'CB',
//   DefensiveMidfielder = 'DM',
//   CentralMidfielder = 'CM',
//   AttackingMidfielder = 'AM',
//   RightMidfielder = 'RM',
//   LeftMidfielder = 'LM',
//   RightWinger = 'RW',
//   LeftWinger = 'LW',
//   Striker = 'ST',
//   Substitute = 'SUB',
// }

// // Enums for football formations
// export enum FootballFormation {
//   FourFourTwo = '4-4-2',
//   FourThreeThree = '4-3-3',
//   ThreeFiveTwo = '3-5-2',
//   FourTwoThreeOne = '4-2-3-1',
//   FourFiveOne = '4-5-1',
//   FiveFourOne = '5-4-1',
//   FourOneFourOne = '4-1-4-1',
// }

// // Enums for basketball positions
// export enum BasketballPosition {
//   PointGuard = 'PG',
//   ShootingGuard = 'SG',
//   SmallForward = 'SF',
//   PowerForward = 'PF',
//   Center = 'C',
//   SixthMan = '6th Man',
// }

// // Enums for basketball formations
// export enum BasketballFormation {
//   ThreeTwo = '3-2',
//   FourOne = '4-1',
//   FiveOut = '5-Out',
//   TwoThree = '2-3',
//   OneTwoTwo = '1-2-2',
//   Triangle = 'Triangle',
// }

// // Enums for volleyball positions
// export enum VolleyballPosition {
//   Setter = 'Setter',
//   OutsideHitter = 'Outside Hitter',
//   MiddleBlocker = 'Middle Blocker',
//   OppositeHitter = 'Opposite Hitter',
//   Libero = 'Libero',
//   Substitute = 'SUB',
// }

// // Enums for volleyball formations
// export enum VolleyballFormation {
//   FiveOne = '5-1',
//   SixTwo = '6-2',
//   FourTwo = '4-2',
//   ThreeThree = '3-3',
//   FourFour = '4-4',
// }

// Define types for stats
export interface PlayerStats {
  [playerId: string]: {
    [stat: string]: number;
  };
}

// Define interface for player lineup
interface PlayerLineup {
  stats?: Record<string, number>;
  player_id: string;
  isSubstitute: boolean;
}
export const toCamelCase = (str: string) => {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

export const getApiErrorMessage = (error: unknown): string | undefined => {
  if (typeof error !== "object" || error === null || !("status" in error)) {
    return "We couldn't complete that action. Check your connection and try again.";
  }

  const { status } = error;
  if (status === "FETCH_ERROR") {
    return "You're offline or the server can't be reached. Check your connection and try again.";
  }
  if (status === "TIMEOUT_ERROR") {
    return "The request took too long. Try again.";
  }
  if (status === 400 || status === 422) {
    return "Some information needs attention. Check the form and try again.";
  }
  if (status === 401) {
    return "You're not signed in. Sign in and try again.";
  }
  if (status === 403) {
    return "You don't have permission to do that. Contact an administrator if you need access.";
  }
  if (status === 404) {
    return "This item could not be found. Refresh the page and try again.";
  }
  if (status === 409) {
    return "This change conflicts with newer information. Refresh the page and try again.";
  }
  if (status === 429) {
    return "Too many requests. Wait a moment, then try again.";
  }
  if (typeof status === "number" && status >= 500) {
    return "The server couldn't complete this action. Try again in a few minutes.";
  }

  return "We couldn't complete that action. Check your connection and try again.";
};

export const getRelevantStats = (sport: string | undefined) => {
  // Define relevant stats for each sport
  switch (sport) {
    case Sports.Football:
      return ["goals", "assists", "yellowCards", "redCards", "mvp"];
    case Sports.Basketball:
      return [
        "points",
        "assists",
        "rebounds",
        "blocks",
        "steals",
        "fouls",
        "mvp",
      ];
    case Sports.Volleyball:
      return ["points", "blocks", "assists", "mvp"];
    default:
      return [];
  }
};

export enum GameWeek {
  GameWeek1 = "GameWeek 1",
  GameWeek2 = "GameWeek 2",
  GameWeek3 = "GameWeek 3",
  GameWeek4 = "GameWeek 4",
  GameWeek5 = "GameWeek 5",
  GameWeek6 = "GameWeek 6",
  Finals = "Finals",
  Playoffs = "Playoffs",
}

// Define interface for team lineup
export interface TeamLineup {
  team_id: string;
  players: PlayerLineup[];
}

// Define interface for fixture
export interface Fixture {
  home_team_id: TeamsProps;
  away_team_id: TeamsProps;
  date: string;
  result?: {
    home_team_score: number;
    away_team_score: number;
  };
  lineup?: {
    home?: TeamLineup;
    away?: TeamLineup;
  };
  stats?: PlayerStats;
  image?: string;
  gameweek: GameWeek;
  isLive: boolean;
}

// Define interface for fixture result properties
export interface FixtureResultProps {
  _id: string;
  sport: string;
  division: string;
  season: string;
  fixtures: Fixture;
}

export const formatDate = (dateString: string) => {
  const options: Intl.DateTimeFormatOptions = {
    weekday: "long",
    month: "long",
    day: "numeric",
  };

  const isToday = (targetDate: Date) => {
    const today = new Date();
    return (
      targetDate.getDate() === today.getDate() &&
      targetDate.getMonth() === today.getMonth() &&
      targetDate.getFullYear() === today.getFullYear()
    );
  };

  const isTomorrow = (targetDate: Date) => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return (
      targetDate.getDate() === tomorrow.getDate() &&
      targetDate.getMonth() === tomorrow.getMonth() &&
      targetDate.getFullYear() === tomorrow.getFullYear()
    );
  };

  const isYesterday = (targetDate: Date) => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    return (
      targetDate.getDate() === yesterday.getDate() &&
      targetDate.getMonth() === yesterday.getMonth() &&
      targetDate.getFullYear() === yesterday.getFullYear()
    );
  };

  const targetDate = new Date(dateString);
  if (isToday(targetDate)) {
    return "Today";
  } else if (isTomorrow(targetDate)) {
    return "Tomorrow";
  } else if (isYesterday(targetDate)) {
    return "Yesterday";
  } else {
    return targetDate.toLocaleDateString("en-US", options);
  }
};
