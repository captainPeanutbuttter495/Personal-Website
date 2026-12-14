// src/planets/coaching-dashboard/notes.js
// The sample notes the core writes when it is clicked. They are not written
// by Claude: they are filled in here from the numbers on screen, in the two
// shapes the real feature returns (the coach's weekly card and the athlete's
// daily note), and they keep to the real prompt's rules: a number behind
// every claim, no guessed causes, a check-in suggested where something
// stands out.
import { DAYS_IN_WINDOW, DAYS_NEEDED, REST_BPM } from "./tuning";
import { TOP_BPM, ZONES, nightSummary, zoneIndex } from "./vitals";

// How far above resting the heart may still be and count as settled.
const SETTLED_WITHIN = 25;

/** One of `choices`, never the one last picked under the same `key`. */
function pick(lab, key, choices) {
  const last = lab.lastPhrase[key] ?? -1;
  let index = Math.floor(Math.random() * choices.length);
  if (choices.length > 1 && index === last) index = (index + 1) % choices.length;
  lab.lastPhrase[key] = index;
  return choices[index];
}

function numbers(lab) {
  const peak = Math.round(lab.peakBpm);
  const now = Math.round(lab.bpm);
  return {
    rallies: lab.rallies,
    rallyWord: lab.rallies === 1 ? "rally" : "rallies",
    peak,
    now,
    rest: REST_BPM,
    over: Math.max(0, now - REST_BPM),
    breaths: Math.round(lab.breaths),
    breathsPeak: Math.round(lab.peakBreaths),
    days: lab.days,
    zone: ZONES[zoneIndex(peak)].name,
    share: Math.round((peak / TOP_BPM) * 100),
    night: nightSummary(),
  };
}

function blockedNote(n) {
  return {
    kind: "blocked",
    label: "Coach's weekly card",
    title: "More data needed",
    sections: [
      {
        heading: null,
        lines: [
          `${n.days} of ${DAYS_IN_WINDOW} days have usable data. A note is written from ${DAYS_NEEDED} or more.`,
          "Scan the athlete to send in another day of readings.",
        ],
      },
    ],
  };
}

function coachNote(lab, n) {
  const worked = n.rallies > 0;

  const summary = worked
    ? pick(lab, "coachSummary", [
        `${n.rallies} ${n.rallyWord} logged this session. Heart rate peaked at ${n.peak} bpm, from a resting ${n.rest} bpm.`,
        `This session: ${n.rallies} ${n.rallyWord}, with heart rate rising from ${n.rest} to a peak of ${n.peak} bpm.`,
      ])
    : `No rallies logged yet. Resting heart rate is ${n.rest} bpm and breathing is ${n.breaths} a minute.`;

  const insights = worked
    ? [
        `Peak heart rate reached the ${n.zone} zone, ${n.share}% of top heart rate.`,
        `Breathing rose to ${n.breathsPeak} breaths a minute and is ${n.breaths} now.`,
      ]
    : [
        `Last night: ${n.night.asleep} asleep, ${n.night.deep} of it deep sleep.`,
        `${n.days} of ${DAYS_IN_WINDOW} days in the window have usable data.`,
      ];

  let attention;
  if (!worked) {
    attention = "Nothing flagged in the days on record.";
  } else if (n.over > SETTLED_WITHIN) {
    attention = pick(lab, "coachAttention", [
      `Heart rate is ${n.now} bpm, still ${n.over} above resting. A check-in before the next drill would show how recovery is going.`,
      `Heart rate has not settled yet: ${n.now} bpm against a resting ${n.rest}. Worth a check-in before the next set.`,
    ]);
  } else {
    attention = `Nothing flagged. Heart rate is back to ${n.now} bpm, within ${SETTLED_WITHIN} of resting.`;
  }

  return {
    kind: "coach",
    label: "Coach's weekly card",
    title: "Coach insight",
    sections: [
      { heading: "Performance summary", lines: [summary] },
      { heading: "Key insights", lines: insights },
      { heading: "Needs attention", lines: [attention] },
    ],
    // The real card says so when part of the week had no data.
    partial:
      n.days < DAYS_IN_WINDOW
        ? `Some data was missing: ${DAYS_IN_WINDOW - n.days} of ${DAYS_IN_WINDOW} days.`
        : null,
  };
}

function athleteNote(lab, n) {
  const worked = n.rallies > 0;
  const sleep = `Sleep last night: ${n.night.asleep}, ${n.night.deep} deep`;

  if (!worked) {
    return {
      kind: "athlete",
      label: "Athlete's daily note",
      title: `Resting heart rate steady at ${n.rest} bpm`,
      sections: [
        { heading: "Key signals", lines: [`Resting heart rate ${n.rest} bpm`, sleep] },
        {
          heading: "Focus",
          lines: ["No training logged yet today", "A good day to get some rallies in"],
        },
      ],
    };
  }

  return {
    kind: "athlete",
    label: "Athlete's daily note",
    title: pick(lab, "athleteTitle", [
      `Heart rate peaked at ${n.peak} bpm today`,
      `${n.rallies} ${n.rallyWord}, peak heart rate ${n.peak} bpm`,
    ]),
    sections: [
      {
        heading: "Key signals",
        lines: [`Peak ${n.peak} bpm, in the ${n.zone} zone`, sleep],
      },
      {
        heading: "Focus",
        lines: [
          n.over > SETTLED_WITHIN
            ? `Let heart rate settle toward ${n.rest + SETTLED_WITHIN} bpm before the next set`
            : `Heart rate is back near resting (${n.now} bpm): ready for the next set`,
          `Aim for a night like the last: ${n.night.asleep} asleep`,
        ],
      },
    ],
  };
}

/**
 * The note for the scene as it stands. `lab` is the scene's state
 * (labState.js). With too few days of data it is the "More data needed"
 * card; after that the coach's card and the athlete's note take turns.
 */
export function composeNote(lab) {
  const n = numbers(lab);
  if (n.days < DAYS_NEEDED) return blockedNote(n);

  const note = lab.notesWritten % 2 === 0 ? coachNote(lab, n) : athleteNote(lab, n);
  lab.notesWritten += 1;
  return note;
}
