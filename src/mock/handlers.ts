import { getCategories } from './handler/CategoryEndpoints';
import { getPlaces, getPlaceDetails } from './handler/PlaceEndpoints';
import { getReviewStats } from './handler/ReviewEndpoints';
import { getTags } from './handler/TagEndPoints';
import { getReviewDetail } from './handler/ReviewEndpoints';
import {
  getMeetingProfiles,
  getMeetingProfileCount,
  getMeetingOpenCount,
  postMeetingSignup,
  openMeetingCard,
} from './handler/MeetingEndpoints';

export const handlers = [
  getCategories,
  getPlaces,
  getPlaceDetails,
  getTags,
  getReviewStats,
  getReviewDetail,
  getMeetingProfiles,
  getMeetingProfileCount,
  getMeetingOpenCount,
  postMeetingSignup,
  openMeetingCard,
];
