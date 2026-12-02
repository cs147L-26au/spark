import { useMemo } from "react";
import { StyleSheet, View, ViewStyle } from "react-native";
import { WebView } from "react-native-webview";
import { colors } from "../theme";
import type { NearbySpark } from "../data/nearbySparks";
import { MAP_SPARK_IMAGES } from "./mapSparkImages";

export type MapMarker = {
  id: string;
  lat: number;
  lng: number;
  name: string;
};

type Props = {
  center: { lat: number; lng: number };
  markers: MapMarker[];
  onSelect: (id: string) => void;
  /** Placeholder other users nearby, drawn as spark mascots. */
  people?: NearbySpark[];
  /** Tapping one of `people` calls this with its id. */
  onSelectPerson?: (id: string) => void;
  style?: ViewStyle;
};

/**
 * An interactive Leaflet map rendered inside a WebView (works in Expo Go).
 * Shows the user's location plus a pin per nearby place; tapping a pin calls
 * onSelect with that place's id.
 */
export function PlacesMap({ center, markers, onSelect, people = [], onSelectPerson, style }: Props) {
  const html = useMemo(() => buildHtml(center, markers, people), [center, markers, people]);

  return (
    <View style={[styles.wrap, style]}>
      <WebView
        originWhitelist={["*"]}
        source={{ html }}
        style={styles.web}
        scrollEnabled={false}
        onMessage={(e) => {
          const id = e.nativeEvent.data;
          if (id.startsWith(PERSON_PREFIX)) onSelectPerson?.(id.slice(PERSON_PREFIX.length));
          else if (id) onSelect(id);
        }}
        // Keep the map readable while tiles load.
        androidLayerType="hardware"
      />
    </View>
  );
}

const PERSON_PREFIX = "person:";
/** Map sparks are 2x the blue dot (22 px). */
const PERSON_SIZE = 44;

function buildHtml(
  center: { lat: number; lng: number },
  markers: MapMarker[],
  people: NearbySpark[]
): string {
  const data = JSON.stringify(markers);
  const peopleData = JSON.stringify(people);
  // Only send the images actually used.
  const images = JSON.stringify(people.length ? MAP_SPARK_IMAGES : []);
  const c = JSON.stringify(center);
  return `<!doctype html>
<html>
<head>
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
<style>
  html, body, #map { height: 100%; margin: 0; }
  .leaflet-container { background: #e9edf5; font-family: -apple-system, system-ui, sans-serif; }
  /* The person: a standard blue location dot that gently pulses (you're active here). */
  .me {
    box-sizing: border-box;
    width: 22px; height: 22px; border-radius: 50%;
    background: #1a73e8; border: 3px solid #fff;
    box-shadow: 0 0 0 4px rgba(26,115,232,0.22);
    animation: pulse 2.4s ease-in-out infinite;
  }
  @keyframes pulse {
    0%, 100% { transform: scale(1); box-shadow: 0 0 0 4px rgba(26,115,232,0.22); }
    50% { transform: scale(1.12); box-shadow: 0 0 0 10px rgba(26,115,232,0.08); }
  }
  /* Another Spark user nearby: a mascot, 2x the blue dot, with the standard spark float. */
  .person {
    width: ${PERSON_SIZE}px; height: ${PERSON_SIZE}px; display: block;
    animation: float 2.8s ease-in-out infinite;
  }
  @keyframes float {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-${Math.round(PERSON_SIZE * 0.08)}px); }
  }
  @media (prefers-reduced-motion: reduce) { .person, .me { animation: none; } }
  /* A nearby place: the Spark sparkle on a white pin. */
  .spark {
    width: 30px; height: 30px; border-radius: 50%;
    background: #fff; border: 1px solid rgba(20,20,20,0.12);
    box-shadow: 0 1px 4px rgba(20,20,20,0.28);
    display: flex; align-items: center; justify-content: center;
  }
</style>
</head>
<body>
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <linearGradient id="sparkGrad" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#7CC4F8"/><stop offset="1" stop-color="#C9F5A8"/>
  </linearGradient>
</defs></svg>
<div id="map"></div>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<script>
  var center = ${c};
  var markers = ${data};
  var people = ${peopleData};
  var images = ${images};
  function send(id) {
    if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(id);
  }
  var map = L.map('map', { zoomControl: true, attributionControl: false })
    .setView([center.lat, center.lng], 14);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }).addTo(map);

  // Other Spark users nearby (placeholders). Tapping one opens a popup in the app.
  people.forEach(function (p, i) {
    var mk = L.marker([p.lat, p.lng], {
      icon: L.divIcon({ className: '', iconSize: [${PERSON_SIZE}, ${PERSON_SIZE}], iconAnchor: [${PERSON_SIZE / 2}, ${PERSON_SIZE / 2}],
        // Stagger the float so the sparks don't bob in sync.
        html: '<img class="person" alt="" style="animation-delay:-' + (i * 0.37).toFixed(2) + 's" src="' + images[p.image] + '"/>' })
    }).addTo(map);
    mk.on('click', function () { send('${"person:"}' + p.id); });
  });

  // The user's own location, on top of everything.
  L.marker([center.lat, center.lng], {
    icon: L.divIcon({ className: '', html: '<div class="me"></div>', iconSize: [22, 22], iconAnchor: [11, 11] }),
    zIndexOffset: 1000
  }).addTo(map);

  var sparkSvg = '<div class="spark"><svg viewBox="119.42 -95.94 130 130" width="19" height="19">' +
    '<g transform="rotate(14 184.42 -30.94)"><path d="M184.42 -91.57 Q200.79 -47.31 245.06 -30.94 Q200.79 -14.57 184.42 29.70 Q168.05 -14.57 123.78 -30.94 Q168.05 -47.31 184.42 -91.57Z" fill="url(#sparkGrad)"/></g>' +
    '</svg></div>';
  var sparkIcon = L.divIcon({ className: '', html: sparkSvg, iconSize: [30, 30], iconAnchor: [15, 15] });

  var pts = [];
  markers.forEach(function (m) {
    var mk = L.marker([m.lat, m.lng], { icon: sparkIcon }).addTo(map);
    mk.bindTooltip(m.name, { direction: 'top', offset: [0, -16] });
    mk.on('click', function () { send(m.id); });
    pts.push([m.lat, m.lng]);
  });

  if (pts.length) {
    try { map.fitBounds(pts, { padding: [44, 44], maxZoom: 15 }); } catch (e) {}
  }
</script>
</body>
</html>`;
}

const styles = StyleSheet.create({
  wrap: {
    overflow: "hidden",
    backgroundColor: "#e9edf5",
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  web: { flex: 1, backgroundColor: "transparent" },
});
