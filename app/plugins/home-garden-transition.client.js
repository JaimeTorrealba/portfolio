import { defineNuxtPlugin, useRouter } from "#imports";
import {
  isGardenPath,
  isHomePath,
  playGardenLeaveForHome,
  playHomeLeaveForGarden,
  undoInterruptedLeave,
} from "@/utils/homeGardenTransition.js";

// Holds each navigation between the home page and the Garden until its leave has played
// (utils/homeGardenTransition.js). The enters are started by the pages themselves, once
// they have mounted.
const isLeavingHomeForGarden = (to, from) => isHomePath(from.path) && isGardenPath(to.path);
const isLeavingGardenForHome = (to, from) => isGardenPath(from.path) && isHomePath(to.path);

// A second click while the leave plays starts a new navigation; it waits for the same
// leave instead of restarting it.
let leaveInFlight = null;
const playLeaveOnce = (playLeave) =>
  (leaveInFlight ??= playLeave().finally(() => {
    leaveInFlight = null;
  }));

export default defineNuxtPlugin(() => {
  useRouter().beforeEach(async (to, from) => {
    // The first navigation is the page load itself (from Vue Router's start location,
    // which also reads as "/"), not a trip.
    if (!from.matched.length) return;
    if (isLeavingHomeForGarden(to, from)) await playLeaveOnce(playHomeLeaveForGarden);
    else if (isLeavingGardenForHome(to, from)) await playLeaveOnce(playGardenLeaveForHome);
    else undoInterruptedLeave(from.path);
  });
});
