import { about } from "./about";
import { adminAnalytics } from "./adminAnalytics";
import { busTrip } from "./busTrip";
import { chatbot } from "./chatbot";
import { common } from "./common";
import { details } from "./details";
import { footer } from "./footer";
import { game } from "./game";
import { matching } from "./game/matching";
import { soTay } from "./game/so-tay";
import { gamification } from "./gamification";
import { landing } from "./landing";
import { language } from "./language";
import { library } from "./library";
import { luckyWheel } from "./luckyWheel";
import { map } from "./map";
import { metadata } from "./metadata";
import { nav } from "./nav";
import { news } from "./news";
import { notFound } from "./notFound";
import { park } from "./park";
import { passport } from "./passport";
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
  soTay,
  adminAnalytics,
  notFound,
  luckyWheel,
} as const;

export default messages;
