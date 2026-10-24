/**
 * Playable zones. Maps are drawn as text, one character per tile:
 *
 *   .  sedge meadow      ,  tall sedge (traps hide here)
 *   T  cajuput trees     ~  canal or pond (blocked)
 *   :  dirt dike         b  bridge
 *   S  rescue station    R  release meadow
 *   P  start, at the station door
 *
 * `regionSlug` picks the species: every catalog animal with a Mekong site in
 * that province can appear. Sites matching `siteKeywords` are the zone's own
 * residents and show up more often.
 */
export interface ZoneDefinition {
  id: string;
  regionSlug: string;
  siteKeywords: string[];
  rows: readonly string[];
}

export const TRAM_CHIM: ZoneDefinition = {
  id: "tram-chim",
  regionSlug: "dong-thap",
  siteKeywords: ["tràm chim"],
  rows: [
    "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT~",
    "T.....................................TT.TTTT..~",
    "T.................,,,.,,............T..T..TT..T~",
    "T...............,,,,,,,,,,,..........T..T.TTT..~",
    "T.....SSSS....,..,,,.,,,,,,,.......TT......T..T~",
    "T.....SSSS.....,,,,.,,,.,,,,.,......TTT.T..T...~",
    "T......::....,,,,,,,.,,,,,,,,,....T.TT...T.T.TT~",
    "T......P:....,,,,,,,,,,,,,,,,,......T..TT....T.~",
    "T......::.....,.,,.,,,,,,,,.,........T.TTTT.T..~",
    "T.:::::::::::::::::::::::::::::::::::T.....T.T.~",
    "T........::............,...........::....T.....~",
    "T........::........................::..........~",
    "T~~~~~~~~bb~~~~~~~~~~~~~~~~~~~~~~~~bb~~~~~~~~~~~",
    "T~~~~~~~~bb~~~~~~~~~~~~~~~~~~~~~~~~bb~~~~~~~~~~~",
    "T........::...................~~...::..........~",
    "T........::...................~~...::..,.,.~~~.~",
    "T......,,::.,,................~~...::.,..,~~~~~~",
    "T....,,,,::.,,,,....T.T.T.....~~...::.,,.,,~~~.~",
    "T....,,,,::,,,,,..T...TTTT....~~,,,::,,,,,,,...~",
    "T......,,::,.,,.....TTTTT.....~~.,,,,,,,,,,,,..~",
    "T.......,::,,.,.......TTTT....~~,,,,,,,,.,,,,,,~",
    "T........::.,......TT..TTT....~~.,,.,,,,,.,,,,,~",
    "T........:::::::::::::::::::::~~,,,.,,,,,,,.,,,~",
    "T............~~~~~............bb:::::::::.,,,,.~",
    "T............~~~~~.........T..bb,,,,,,,,,,,.,,.~",
    "T.....T......~~~~.,...,...TTTT~~,,,,,,,,,,,.,,,~",
    "T....T.T..T....,,,,,,,,,.TTTTT~~,,,,,,,,,,,,,,.~",
    "T..TT...T....,,,,,,,,,,..,,...~~,,,,,,,,,,.,,,,~",
    "TT.TT..T.T..,,,,,,,,,,,,,,,.,.~~,,,.,,,,,,,,,,.~",
    "T.....TT...,,,,,,,.,,.,,,,...,~~,,,,,,,,,,,,,..~",
    "TTT.TTTTTTTTT,,,,,,,,,,,,,,,,,~~.,,,,,,,,RRRRR.~",
    "TTTTTTT...TTT,,,.,,,,,,.,,,,.,~~..,,,.,,,RRRRR.~",
    "TTTTTTTT...,,,,,,,,,,,,,,,,,,.~~....,,.,.RRRRR.~",
    "TTTTTTTTT.TT,,,,,,,,,,.,,,.,..~~...,,....RRRRR.~",
    "TTTTTTT......,,,,,,,,,,,......~~...............~",
    "T~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~",
  ],
};

export const RANGER_ZONES: readonly ZoneDefinition[] = [TRAM_CHIM];
