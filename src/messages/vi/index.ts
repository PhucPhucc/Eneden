import { about } from "./about";
import { adminAnalytics } from "./adminAnalytics";
import { busTrip } from "./busTrip";
import { chatbot } from "./chatbot";
import { common } from "./common";
import { details } from "./details";
import { footer } from "./footer";
import { game } from "./game";
import { gamification } from "./gamification";
import { landing } from "./landing";
import { language } from "./language";
import { library } from "./library";
import { map } from "./map";
import { matching } from "./matching";
import { metadata } from "./metadata";
import { nav } from "./nav";
import { news } from "./news";
import { park } from "./park";
import { passport } from "./passport";
import { ranger } from "./ranger";
import { share } from "./share";
import { shop } from "./shop";

const messages = {
  metadata,
  language,
  common,
  nav,
  news,
  landing,
  library,
  footer,
  details,
  matching,
  game,
  chatbot,
  gamification,
  passport,
  map,
  park,
  about,
  share,
  shop,
  busTrip,
  ranger,
  adminAnalytics,
} as const;

export default messages;
