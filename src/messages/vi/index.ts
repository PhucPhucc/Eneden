import { about } from "./about";
import { chatbot } from "./chatbot";
import { common } from "./common";
import { cta } from "./cta";
import { details } from "./details";
import { ecosystem } from "./ecosystem";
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
import { park } from "./park";
import { passport } from "./passport";
import { personalityQuiz } from "./personalityQuiz";
import { quote } from "./quote";
import { sponsorship } from "./sponsorship";
import { story } from "./story";
import { stubs } from "./stubs";

const messages = {
  metadata,
  language,
  common,
  nav,
  hero,
  landingStory,
  quote,
  story,
  museum,
  cta,
  footer,
  stubs,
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
  ecosystem,
} as const;

export default messages;
