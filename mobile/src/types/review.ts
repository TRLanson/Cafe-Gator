import { RatingKey } from '../constants/reviewOptions';

export type Scores = Record<RatingKey, number | null>;

export type Review = {
  overall: number | null;
  scores: Scores;
  wifi: string | null;
  outlets: string | null;
  laptopFriendly: boolean | null;
  tableSize: string | null;
  noise: string | null;
  timeLimit: boolean | null;
  crowd: string | null;
  peakHours: string;
  vibeTags: string[];
  comment: string;
};

export type CafeStats = {
  reviewCount: number;
  overall: number | null;
  scores: Scores;
  wifi: string | null;
  outlets: string | null;
  laptopFriendly: boolean | null;
  tableSize: string | null;
  noise: string | null;
  timeLimit: boolean | null;
  crowd: string | null;
  peakHours: string | null;
  topVibes: string[];
};