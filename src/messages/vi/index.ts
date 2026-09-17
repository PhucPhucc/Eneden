import { about } from "./about";
import { chatbot } from "./chatbot";
import { common } from "./common";
import { cta } from "./cta";
import { details } from "./details";
import { footer } from "./footer";
import { game } from "./game";
import { gamification } from "./gamification";
import { hero } from "./hero";
import { landingStory } from "./landing-story";
import { language } from "./language";
import { map } from "./map";
import { matching } from "./matching";
import { metadata } from "./metadata";
import { museum } from "./museum";
import { nav } from "./nav";
import { news } from "./news";
import { park } from "./park";
import { passport } from "./passport";
import { personalityQuiz } from "./personalityQuiz";
import { sponsorship } from "./sponsorship";

const messages = {
  metadata,
  language,
  common,
  nav,
  news,
  hero,
  landingStory,
  museum,
  cta,
  footer,
  details,
  matching,
  game,
  chatbot,
  gamification,
  passport,
  sponsorship,
  personalityQuiz,
  map,
  park,
  about,
} as const;

export default messages;
