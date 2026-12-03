# Spark | Interactive prototype

Spark is a mobile prototype for discovering shared spaces such as cafes, libraries, and parks. Use it before heading out to find a place or make a plan. Once you're there, check in to see who shares your interests and signal that you're open to meeting. Spark was built for Stanford's CS 147L, and you can try the prototype away from campus using sample spaces.

## Set up and run

1. Install Node.js 22.23.3 or a newer Node 22 release on your computer and an Expo Go version compatible with Expo SDK 58 on an iOS or Android phone.
2. Open the [Spark repository](https://github.com/cs147L-26au/spark), clone or download it, and open a terminal in the project folder.
3. Install dependencies and start Expo.

   ```sh
   npm ci
   npm start
   ```

   In Windows PowerShell, use `npm.cmd` in place of `npm` if script execution blocks the commands.
4. Connect the phone and computer to the same Wi-Fi network. Scan the terminal QR code with the iPhone Camera app or the Expo Go scanner on Android. If the phone cannot reach the server, stop Expo and run `npm run start:tunnel`, then scan the new code. Keep the server running while testing.
5. For the simplest test, leave the optional environment variables unset. Tap **Get started**, use a test name, choose interests and preferences, and select a city or use your device location. Allow camera access if you plan to test the selfie step.

### Optional live services

Create a local `.env` in the project folder and add only the settings you need. Restart Expo after changing them.

| To enable | Setup |
| --- | --- |
| Nearby Google Places results | Set `EXPO_PUBLIC_GOOGLE_PLACES_KEY` to a key configured for Places API (New) with billing enabled. |
| Email sign-in, saved profile fields, and live check-in presence | Use the team's Supabase project. For a fresh project, run [profiles.sql](supabase/profiles.sql) in its SQL Editor. Set `EXPO_PUBLIC_SUPABASE_URL` to the project URL and `EXPO_PUBLIC_SUPABASE_ANON_KEY` to its public publishable or anon key. With this configuration, **Get started** opens account creation. |

## Try the three prototype tasks

1. **Find a space that fits.** Browse **Home** recommendations or search in **Discover**. Use filters on a Home **See more** page, open a space for details, and tap its heart. Find it again under **Profile → More → My Favorites**.
2. **Plan a solo or group visit.** Open **My Groups**, then **My Solo Group**, or create a group and choose demo invitees. Select a day and tap **New plan**. Pick a time and one or more moods, choose a place under **Where's the plan?**, and save. Open the saved plan from the calendar to review or edit it.
3. **Check in and meet someone.** Open a space, tap **Check in**, complete the location and selfie steps, and choose **View checked-in users**. Select a demo person and send a Spark. If it's mutual, follow the meetup prompts, try the activity suggestions, and open the meetup record after ending the meetup.

## Wizard of Oz and prototype limits

| Feature | How to operate it and what to expect |
| --- | --- |
| Places and proximity | Leave the Places key unset for a repeatable sample catalog. Sample spaces without coordinates pass the location step automatically. For a real location, Spark compares your position with the space's coordinates. If the check fails, use **Skip verification (demo)** to keep testing. Sample ratings, events, and accessibility amenities are illustrative. Confirm real access details with the venue. |
| Check-in and Sparks | Demo people and reciprocal Sparks are simulated automatically so one tester can complete the flow. If a Spark is one-way, try another demo person. With Supabase configured, two phones checked in to the same space see each other live. Sparks between them are real: a match happens only when both people spark each other. The meetup steps sync too, so each phone sees when the other says yes, finds them, checks off ideas, or ends the meetup. Use test names. |
| Selfie | Take a test photo and tap **Continue**. Spark uses the camera preview to demonstrate the check-in step. The image stays local, and the prototype performs no identity check. |
| Friends, plans, and calendar sync | Friend and group requests use demo data and stay on the device. Favorites, groups, plans, meetup records, and the active sign-in session can reset on reload. Supabase can save supported profile fields. Repeat and external calendar selections are recorded in the prototype without creating recurring events or syncing to an external calendar. |

## Accessibility

- **Navigation and input.** Many controls use readable labels, screen-reader roles, and selected or disabled states. Forms show written error messages. In Discover, use the searchable list if the map is difficult to navigate. The plan time picker supports typing as well as tapping the clock face.
- **Motion and feedback.** Some animations respect the device's Reduce Motion setting. Check-in status also appears as text. Full VoiceOver and TalkBack coverage, largest system text sizes, and contrast across all screens remain unverified. Map pins, sliders, and the camera framing step may be difficult to use with assistive technology.
- **Running an accessible test.** Offer city search in place of device location during onboarding. If location verification blocks the meetup task, use its demo bypass. The selfie step still requires a working camera and permission, so offer to demonstrate the check-in flow separately or let the participant test discovery and planning instead. Ask before assisting with a gesture and record any assistance as a barrier encountered during testing.
