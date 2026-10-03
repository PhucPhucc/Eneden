import { about } from "./about";
import { atmosphere } from "./atmosphere";
import { chatbot } from "./chatbot";
import { common } from "./common";
import { details } from "./details";
import { footer } from "./footer";
import { game } from "./game";
import { gamification } from "./gamification";
import { landing } from "./landing";
import { language } from "./language";
import { map } from "./map";
import { matching } from "./matching";
import { metadata } from "./metadata";
import { nav } from "./nav";
import { news } from "./news";
import { park } from "./park";
import { passport } from "./passport";
import { personalityQuiz } from "./personalityQuiz";
import { share } from "./share";

const messages = {
  metadata,
  language,
  common,
  nav,
  news,
  landing,
  atmosphere,
  footer,
  details,
  matching,
  game,
  chatbot,
  gamification,
  passport,
  personalityQuiz,
  map,
  park,
  about,
  share,
} as const;

export default messages;
