import { useMemo } from "react";
import { StyleSheet, View, ViewStyle } from "react-native";
import { WebView } from "react-native-webview";
import { colors } from "../theme";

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
  style?: ViewStyle;
};

/**
 * An interactive Leaflet map rendered inside a WebView (works in Expo Go).
 * Shows the user's location plus a pin per nearby place; tapping a pin calls
 * onSelect with that place's id.
 */
export function PlacesMap({ center, markers, onSelect, style }: Props) {
  const html = useMemo(() => buildHtml(center, markers), [center, markers]);

  return (
    <View style={[styles.wrap, style]}>
      <WebView
        originWhitelist={["*"]}
        source={{ html }}
        style={styles.web}
        scrollEnabled={false}
        onMessage={(e) => {
          const id = e.nativeEvent.data;
          if (id) onSelect(id);
        }}
        // Keep the map readable while tiles load.
        androidLayerType="hardware"
      />
    </View>
  );
}

function buildHtml(
  center: { lat: number; lng: number },
  markers: MapMarker[]
): string {
  const data = JSON.stringify(markers);
  const c = JSON.stringify(center);
  return `<!doctype html>
<html>
<head>
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
<style>
  html, body, #map { height: 100%; margin: 0; }
  .leaflet-container { background: #e9edf5; font-family: -apple-system, system-ui, sans-serif; }
  /* The person: a standard blue location dot. */
  .me {
    width: 16px; height: 16px; border-radius: 50%;
    background: #1a73e8; border: 3px solid #fff;
    box-shadow: 0 0 0 6px rgba(26,115,232,0.20);
  }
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
  function send(id) {
    if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(id);
  }
  var map = L.map('map', { zoomControl: true, attributionControl: false })
    .setView([center.lat, center.lng], 14);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }).addTo(map);

  // The user's own location.
  L.marker([center.lat, center.lng], {
    icon: L.divIcon({ className: '', html: '<div class="me"></div>', iconSize: [18, 18], iconAnchor: [9, 9] })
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
