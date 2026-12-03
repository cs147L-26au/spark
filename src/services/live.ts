import type { RealtimeChannel } from "@supabase/supabase-js";
import { supabase } from "./supabase";

/** What a checked-in phone shares with others at the same space. */
export type LiveUser = {
  id: string;
  name: string;
  interests: string[];
  checkedInAt: number;
};

/** Random per app session, so each phone shows up as its own person. */
export const DEVICE_ID = `live-${Math.random().toString(36).slice(2, 10)}`;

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
