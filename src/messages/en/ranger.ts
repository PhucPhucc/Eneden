export const ranger = {
  meta: {
    title: "Mekong Ranger | Eneden",
    description:
      "A 2.5D adventure: be a ranger at Tram Chim, clear traps, rescue wild animals and photograph the Mekong Delta's rare species.",
  },
  eyebrow: "ENEDEN field notes · Game",
  title: "Mekong Ranger",
  intro:
    "Put on the ranger's uniform and patrol the sedge meadows and cajuput forest. Clear traps, bring injured animals to the station and quietly photograph your wild neighbours.",
  back: "Back to home",
  hub: {
    zone: "Tram Chim National Park",
    province: "Dong Thap",
    zoneIntro:
      "Sedge meadows, canals and cajuput forest, where sarus cranes return every dry season.",
    health: "Habitat health",
    healthHint:
      "Clear traps, rescue animals and photograph new species to heal the habitat. Vulnerable species appear from 30%, Endangered from 60%, Critically Endangered from 85%.",
    seen: "Photographed {count}/{total} species",
    rescued: "Rescued {count} animals",
    expeditions: "{count} patrols",
    start: "Start patrol",
    noSpecies: "No species data for this zone yet.",
    howTo: "How to play",
    controls: {
      move: "WASD or arrow keys to walk",
      sneak: "Hold Shift to sneak",
      action: "Hold Space or E to clear traps and take photos",
      touch:
        "On a phone: stick on the left, hand button on the right. Push the stick gently to sneak.",
    },
    goals: {
      traps: "Traps hide in the tall sedge; you only see them up close.",
      rescue: "Trapped animals follow you. Take them to the rescue station.",
      photo: "Sneak up on animals to photograph them. Run and they bolt.",
      night: "At night, species that only come out after dark appear.",
    },
  },
  hud: {
    traps: "Traps cleared {cleared}/{total}",
    following: "Following",
    end: "End patrol",
    hint: "WASD/arrows to walk · Shift to sneak · Space to act",
    sneak: "You're running. Sneak so the animals don't take fright.",
    night: "Night has fallen: nocturnal species are coming out.",
    prompt: {
      trap: "Hold to clear the {trap}",
      photo: "Hold to photograph the {name}",
      station: "Hand the animals to the rescue station",
    },
    joystick: "Movement stick",
    action: "Action",
  },
  traps: {
    snare: "snare",
    net: "net",
    cage: "cage",
    poison: "pesticide sack",
  },
  fact: {
    cleared: "Cleared the {trap}",
    threat: "A real threat to the {name}: {title}",
    action: "What you can do in real life:",
    hotline: "See wildlife being hunted or sold? Call {hotline} (free).",
    close: "Close",
  },
  rescue: {
    title: "A {name} is caught in a {trap}!",
    ask: "What do you do?",
    choices: {
      station: {
        label: "Free it carefully and take it to the rescue station",
        why: "Trapped animals are usually hurt and need a vet check before release.",
      },
      "release-now": {
        label: "Let it go right here",
        why: "It's injured. Released unchecked, it may not survive.",
      },
      "keep-pet": {
        label: "Take it home to keep it safe",
        why: "Keeping wild animals at home is illegal, and they lose the skills to survive in the wild.",
      },
    },
    right: "Exactly right!",
    wrong: "Not quite",
    follows: "The {name} will follow you. Bring it to the rescue station!",
    teammate:
      "Your hands are full, so a teammate takes the {name} to the station.",
    continue: "Continue",
  },
  care: {
    title: "Caring for the {name}",
    ask: "What does the {name} need to eat?",
    diets: {
      carnivore: "Meat and small animals",
      herbivore: "Plants",
      omnivore: "A mixed diet",
      piscivore: "Fish",
      insectivore: "Insects",
    },
    right: "That's right!",
    wrong: "Not quite.",
    fact: "In the wild: {diet}",
    next: "Next animal",
    done: "Done, back to patrol",
  },
  photo: {
    taken: "Photographed the {name}",
    new: "New species in the album!",
  },
  summary: {
    title: "Patrol over",
    traps: "Traps cleared",
    rescued: "Animals rescued",
    photos: "Species photographed",
    newPhotos: "{count} new species",
    choices: "Handled {right}/{total} situations correctly",
    health: "Habitat +{gain}%, now {total}%",
    unlocked: "The habitat is healthy enough for {status} species to appear!",
    again: "Patrol again",
  },
} as const;
