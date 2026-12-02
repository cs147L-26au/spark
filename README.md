# Spark | Final high-fidelity prototype

People go to shared spaces like cafés, libraries, and parks to explore and connect, but approaching someone new can be difficult. Spark is a mobile prototype that makes it easier to start a spontaneous conversation with someone who shares your interests. Use it to discover a nearby space, see who's open to meeting while you're there, and make plans to get together again.

Spark was built for Stanford's CS 147L course. It uses Google Places to find real spaces near your chosen location, so you can try it in your own neighborhood or on your campus.

## 1. Set up the prototype

1. Install Node.js 22.23.3 (or a later Node 22 release) and an Expo Go version compatible with Expo SDK 58 on an Android or iOS phone.
2. Clone or download this repository. To test with live places, copy [.env.example](.env.example) to `.env` and set `EXPO_PUBLIC_GOOGLE_PLACES_KEY` to your own restricted key for Google Places API (New), with billing enabled.
3. From the project folder, run:

   ```sh
   npm ci
   npm start
   ```

4. Connect the phone and computer to the same Wi-Fi network and scan the terminal QR code to open Spark in Expo Go. If your network blocks the connection, stop the server and try `npm run start:tunnel`.
5. Tap **Get started** and complete onboarding with a test name, interests, preferences, and a location. You can choose a city or use your device's location. Allow camera access when testing the check-in selfie.

Restart Expo if you change the key in `.env`.

On Windows, use a folder outside OneDrive if Metro reports a `readlink` error. The current app configuration also references a missing icon file. Expo Go still serves the project, but the icon path needs updating before a standalone native build.

## 2. Try the prototype tasks

- **Find a space that fits.** Browse recommendations on **Home** or search in **Discover**. Open a space to see its details, use filters on a Home **See more** page, or tap the heart to save a place for later.
- **Make a solo or group plan.** In **My Groups**, open the solo calendar or tap **New group** to name a group and choose demo friends. Pick a day and tap **New plan**. Set a time, choose one or more moods, and open **Where's the plan?** to browse recommended spaces or search. Save the plan, then open it from the calendar to view or edit it.
- **Check in and meet someone.** Open a space and tap **Check in**. Continue through location verification and take a selfie. View checked-in users, select someone, and send a **Spark**, which signals interest in meeting. If the simulated Spark is mutual, follow the meetup flow, try the suggested activities, and view the meetup record. Try another demo person if the first Spark is one-way.

## 3. Prototype limitations

- Spark has no backend or real sign-in. Profile edits, favorites, groups, plans, and meetup records are stored in memory and can reset when the app reloads. Friends, invites, checked-in users, and mutual Sparks are simulated. They do not contact other devices.
- Spark falls back to built-in places if a key or location is missing, the request fails, or Google Places returns zero results. Some ratings, events, and place attributes, including accessibility amenities, are sample estimates. Live location checks depend on device permissions and accuracy. Fallback places without coordinates skip the proximity comparison. The selfie step demonstrates camera capture and does not verify identity.
- Repeat and external calendar choices are recorded for the prototype. They do not create recurring events or sync with Google Calendar, Apple Calendar, or Outlook.

## 4. Accessibility considerations and limitations

- The app uses text labels and accessibility roles on many controls, including icon-only actions. It exposes selected and disabled states on many interactive elements and provides written form errors. Discover offers a searchable list alongside the map, and the time picker supports typing as well as tapping the clock face.
- Some motion and press effects respect the device's Reduce Motion setting. Full VoiceOver and TalkBack coverage, large-text layouts, and contrast across every screen have not been validated. Map pins, sliders, and the camera workflow may still be difficult to use with assistive technology. The selfie step currently requires a working camera and permission to use it.
