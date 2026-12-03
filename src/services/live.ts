import type { RealtimeChannel } from "@supabase/supabase-js";
import { supabase } from "./supabase";

/** Where a live meetup is, from one phone's side. */
export type LiveMeetupStage = "accepted" | "found" | "ended" | "declined";

/** One phone's side of a meetup with another live user. */
export type LiveMeetup = {
  /** The other phone's `DEVICE_ID`. */
  with: string;
  stage: LiveMeetupStage;
  /** Meetup ideas this phone has checked off. */
  ideas: string[];
};

/** What a checked-in phone shares with others at the same space. */
export type LiveUser = {
  id: string;
  name: string;
  interests: string[];
  checkedInAt: number;
  /**
   * Live users this phone has sparked. Everyone on the channel receives it,
   * but the app only acts on it when both phones list each other (a mutual
   * spark). A one-way spark is never shown to the person who received it.
   */
  sparked: string[];
  /** This phone's current meetup, or null. */
  meetup: LiveMeetup | null;
};

/** Random per app session, so each phone shows up as its own person. */
export const DEVICE_ID = `live-${Math.random().toString(36).slice(2, 10)}`;

/** True for people from another phone, as opposed to generated demo people. */
export function isLiveId(id: string): boolean {
  return id.startsWith("live-");
}

/**
 * Joins the space's Realtime presence channel and shares `me`.
 * `onUsers` gets everyone else checked in there, live. Returns the channel
 * (so the caller can re-`track` updated info) and a `leave` function.
 */
export function joinSpace(
  spaceId: string,
  me: LiveUser,
  onUsers: (users: LiveUser[]) => void
): { channel: RealtimeChannel; leave: () => void } | null {
  if (!supabase) return null;
  const channel = supabase.channel(`space:${spaceId}`, {
    config: { presence: { key: me.id } },
  });

  channel
    .on("presence", { event: "sync" }, () => {
      const state = channel.presenceState<LiveUser>();
      const users: LiveUser[] = [];
      for (const [key, metas] of Object.entries(state)) {
        const latest = metas[metas.length - 1];
        if (key !== me.id && latest) {
          users.push({
            id: latest.id,
            name: latest.name,
            interests: latest.interests ?? [],
            checkedInAt: latest.checkedInAt,
            // Older builds don't send these fields.
            sparked: Array.isArray(latest.sparked) ? latest.sparked : [],
            meetup: latest.meetup ?? null,
          });
        }
      }
      onUsers(users);
    })
    .subscribe((status) => {
      if (status === "SUBSCRIBED") void channel.track(me);
    });

  return {
    channel,
    leave: () => {
      void channel.untrack();
      void supabase?.removeChannel(channel);
    },
  };
}
