// src/planets/coaching-dashboard/vitals.js
// The vital signs the scoreboard can show, and the shape each one draws on
// the ribbon round the court. A click on the scoreboard moves on to the next.
//
// Every value is simulated. The system records heart rate, not an ECG: the
// heart's trace here is a drawing of a beat, not a recording of one.
import { ATHLETE_AGE, COLORS } from "./tuning";

/* ============================================================
   🌙 THE SAMPLE NIGHT (EDIT THESE)
   One night of sleep stages, in order: [stage, minutes]. The
   sleep trace runs through it and the notes quote its totals.
   ============================================================ */

export const NIGHT = [
  ["awake", 8],
  ["light", 34],
  ["deep", 42],
  ["light", 26],
  ["rem", 18],
  ["light", 44],
  ["deep", 36],
  ["light", 30],
  ["rem", 32],
  ["awake", 6],
  ["light", 52],
  ["rem", 44],
  ["light", 38],
  ["rem", 36],
  ["awake", 12],
];

/* ============================================================
   🎚️ TRAINING ZONES (EDIT THESE)
   Each starts at a share of the top heart rate (220 less age).
   ============================================================ */

export const TOP_BPM = 220 - ATHLETE_AGE;

export const ZONES = [
  { name: "Easy", from: 0, level: -0.72 },
  { name: "Fat burn", from: 0.5, level: -0.24 },
  { name: "Cardio", from: 0.7, level: 0.26 },
  { name: "Peak", from: 0.85, level: 0.76 },
];

// The colours a trace can be drawn in, by number. The shader on the ribbon
// is handed this list.
export const TINTS = [
  COLORS.heart, // 0
  COLORS.breath, // 1
  COLORS.awake, // 2
  COLORS.rem, // 3
  COLORS.lightSleep, // 4
  COLORS.deepSleep, // 5
  COLORS.easy, // 6
  COLORS.fatBurn, // 7
  COLORS.cardio, // 8
  COLORS.peak, // 9
];

const STAGES = {
  awake: { tint: 2, level: 0.76 },
  rem: { tint: 3, level: 0.26 },
  light: { tint: 4, level: -0.24 },
  deep: { tint: 5, level: -0.72 },
};
const ZONE_TINT = 6; // the first zone's colour; the rest follow it

const NIGHT_MINUTES = NIGHT.reduce((sum, [, minutes]) => sum + minutes, 0);

function bump(p, centre, width) {
  return Math.exp(-(((p - centre) / width) ** 2));
}

/** One heartbeat as a monitor draws it, for p from 0 to 1. About -0.3 to 1. */
export function heartbeatShape(p) {
  return (
    0.13 * bump(p, 0.12, 0.03) -
    0.16 * bump(p, 0.208, 0.013) +
    bump(p, 0.24, 0.018) -
    0.3 * bump(p, 0.275, 0.015) +
    0.26 * bump(p, 0.46, 0.055)
  );
}

/** How hard the heart is beating at p through a beat: two swells and a rest. */
export function beatStrength(p) {
  return Math.max(bump(p, 0.26, 0.05), 0.55 * bump(p, 0.52, 0.06));
}

/** A breath for p from 0 to 1: in quicker than out. -1 empty, 1 full. */
export function breathShape(p) {
  const eased = p < 0.4 ? (p / 0.4) * 0.5 : 0.5 + ((p - 0.4) / 0.6) * 0.5;
  return -Math.cos(eased * Math.PI * 2);
}

/** The stage of the sample night a share `phase` of the way through it. */
function stageAt(phase) {
  let minute = (phase % 1) * NIGHT_MINUTES;
  for (const [stage, minutes] of NIGHT) {
    if (minute < minutes) return STAGES[stage];
    minute -= minutes;
  }
  return STAGES.awake;
}

/** Which zone a heart rate falls in: its place in ZONES. */
export function zoneIndex(bpm) {
  const share = bpm / TOP_BPM;
  let index = 0;
  ZONES.forEach((zone, i) => {
    if (share >= zone.from) index = i;
  });
  return index;
}

function hoursAndMinutes(minutes) {
  return `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, "0")} m`;
}

/** The sample night's totals, as the notes and the scoreboard quote them. */
export function nightSummary() {
  const total = (wanted) =>
    NIGHT.filter(([stage]) => wanted.includes(stage)).reduce(
      (sum, [, minutes]) => sum + minutes,
      0,
    );
  return {
    asleep: hoursAndMinutes(total(["light", "deep", "rem"])),
    deep: hoursAndMinutes(total(["deep"])),
    rem: hoursAndMinutes(total(["rem"])),
  };
}

/** How far through a beat the heart was, `ago` seconds back. */
function heartPhase(lab, ago) {
  const phase = lab.heartPhase - (lab.bpm / 60) * ago;
  return ((phase % 1) + 1) % 1;
}

function breathPhase(lab, ago) {
  const phase = lab.breathPhase - (lab.breaths / 60) * ago;
  return ((phase % 1) + 1) % 1;
}

/* Each vital: its name, its colour on the scoreboard, what the ribbon drew
   for it `ago` seconds back ([height from -1 to 1, colour number]) and what
   the scoreboard reads ({ value, unit }). `lab` is the scene's state
   (labState.js); `nightRate` is how much of the sample night goes by in a
   second. */
export const VITALS = [
  {
    id: "heart",
    label: "Heart rate",
    color: COLORS.heart,
    sample: (lab, ago) => [-0.42 + 1.2 * heartbeatShape(heartPhase(lab, ago)), 0],
    read: (lab) => ({ value: String(Math.round(lab.bpm)), unit: "bpm" }),
  },
  {
    id: "breath",
    label: "Breathing",
    color: COLORS.breath,
    sample: (lab, ago) => [0.62 * breathShape(breathPhase(lab, ago)), 1],
    read: (lab) => ({ value: String(Math.round(lab.breaths)), unit: "breaths / min" }),
  },
  {
    id: "sleep",
    label: "Sleep stages",
    color: COLORS.rem,
    sample: (lab, ago, nightRate) => {
      const stage = stageAt(lab.nightPhase - ago * nightRate + 1000);
      return [stage.level, stage.tint];
    },
    read: () => ({ value: nightSummary().asleep, unit: "asleep, sample night" }),
  },
  {
    id: "zones",
    label: "Training zone",
    color: COLORS.fatBurn,
    sample: (lab, ago) => {
      const index = zoneIndex(lab.bpm);
      // A small beat rides on the block, so it is seen to be live.
      return [
        ZONES[index].level + 0.09 * heartbeatShape(heartPhase(lab, ago)),
        ZONE_TINT + index,
      ];
    },
    read: (lab) => ({
      value: ZONES[zoneIndex(lab.bpm)].name,
      unit: `${Math.round((lab.bpm / TOP_BPM) * 100)}% of top heart rate`,
    }),
  },
];

/** The colour a vital's reading is shown in on the scoreboard, as it is now. */
export function vitalColor(index, lab) {
  if (VITALS[index].id === "zones") return TINTS[ZONE_TINT + zoneIndex(lab.bpm)];
  return VITALS[index].color;
}
