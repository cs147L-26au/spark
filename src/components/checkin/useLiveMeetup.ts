import { isLiveId, type LiveMeetup, type LiveMeetupStage } from "../../services/live";
import { useApp } from "../../state/AppStore";

/**
 * Real-time meetup state with a live person (another phone). For demo people
 * `live` is false and everything else is inert, so screens behave as before.
 */
export function useLiveMeetup(spaceId: string, personId: string | undefined, isHere: boolean) {
  const { liveMeetupWith, setLiveMeetupStage, setLiveMeetupIdeas } = useApp();
  const live = !!personId && isLiveId(personId);
  const { mine, theirs } = personId
    ? liveMeetupWith(spaceId, personId)
    : { mine: null, theirs: null };
  return {
    live,
    mine,
    theirs,
    /** They checked out of the space (or closed the app). */
    gone: live && !isHere,
    setStage: (stage: LiveMeetupStage) => {
      if (personId) setLiveMeetupStage(spaceId, personId, stage);
    },
    setIdeas: (ideas: string[]) => setLiveMeetupIdeas(spaceId, ideas),
  };
}

/** One short status line about the other person, or undefined when there's nothing to say. */
export function liveStatusLine(
  name: string,
  theirs: LiveMeetup | null,
  gone: boolean,
  waitingCopy?: string
): string | undefined {
  if (gone) return `${name} checked out of this space.`;
  if (!theirs) return waitingCopy;
  switch (theirs.stage) {
    case "accepted":
      return `${name} wants to meet up too!`;
    case "found":
      return `${name} found you! Say hi.`;
    case "ended":
      return `${name} ended the meetup.`;
    case "declined":
      return `${name} changed their mind. That's okay!`;
  }
}
