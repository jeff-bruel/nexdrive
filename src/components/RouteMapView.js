import React, { useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, View, Text, ActivityIndicator } from 'react-native';
import { WebView } from 'react-native-webview';
import { colors } from '../theme/colors';

// Carte réelle (fonds OpenStreetMap via CARTO) affichée dans une WebView avec
// Leaflet : le véhicule, la destination et l'itinéraire tracé entre les deux.
// Aucun compte ni clé d'API n'est nécessaire, contrairement à Google Maps.
//
// Props :
//  - vehicle     : { latitude, longitude }  position en direct du véhicule
//  - destination : { latitude, longitude }  point d'arrivée (peut être null)
//  - routeCoords : [[lat, lng], …]          tracé de l'itinéraire
//  - follow      : recentrer la carte sur le véhicule à chaque mise à jour
export default function RouteMapView({ vehicle, destination, routeCoords, follow = true, style }) {
  const webRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const fittedRef = useRef(false);

  const html = useMemo(buildHtml, []);

  // Envoi de l'état à la carte dès qu'elle est prête, puis à chaque changement.
  useEffect(() => {
    if (!ready || !vehicle) return;
    const payload = {
      vehicle,
      destination: destination || null,
      route: routeCoords || [],
      follow,
      fit: !fittedRef.current,
    };
    fittedRef.current = true;
    webRef.current?.injectJavaScript(
      `window.NEXDRIVE && window.NEXDRIVE.update(${JSON.stringify(payload)}); true;`
    );
  }, [ready, vehicle, destination, routeCoords, follow]);

  return (
    <View style={[styles.container, style]}>
      <WebView
        ref={webRef}
        originWhitelist={['*']}
        source={{ html, baseUrl: 'https://nexdrive.local' }}
        style={styles.web}
        javaScriptEnabled
        domStorageEnabled
        scrollEnabled={false}
        overScrollMode="never"
        androidLayerType="hardware"
        setSupportMultipleWindows={false}
        onError={() => setFailed(true)}
        onHttpError={() => setFailed(true)}
        onMessage={(event) => {
          const msg = event.nativeEvent.data;
          if (msg === 'ready') setReady(true);
          if (msg === 'error') setFailed(true);
        }}
      />

      {!ready && !failed ? (
        <View style={styles.overlay} pointerEvents="none">
          <ActivityIndicator color={colors.primary} size="large" />
          <Text style={styles.overlayText}>Chargement de la carte…</Text>
        </View>
      ) : null}

      {failed ? (
        <View style={styles.overlay} pointerEvents="none">
          <Text style={styles.overlayTitle}>Carte indisponible</Text>
          <Text style={styles.overlayText}>
            Vérifiez votre connexion internet : le suivi GPS continue de fonctionner.
          </Text>
        </View>
      ) : null}
    </View>
  );
}

// Page Leaflet autonome injectée dans la WebView.
function buildHtml() {
  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
<style>
  html, body, #map { height: 100%; margin: 0; padding: 0; background: #EAE7E1; }
  .leaflet-control-attribution { font-size: 9px; opacity: .65; }
  .veh-dot {
    width: 20px; height: 20px; border-radius: 50%;
    background: ${colors.primary}; border: 3px solid #fff;
    box-shadow: 0 0 0 6px rgba(230,0,18,.20), 0 2px 6px rgba(0,0,0,.35);
  }
  .dest-dot {
    width: 18px; height: 18px; border-radius: 50%;
    background: #fff; border: 4px solid #1A1A1A;
    box-shadow: 0 2px 6px rgba(0,0,0,.35);
  }
</style>
</head>
<body>
<div id="map"></div>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<script>
(function () {
  var send = function (m) {
    if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(m);
  };

  if (typeof L === 'undefined') { send('error'); return; }

  var map = L.map('map', { zoomControl: false, attributionControl: true });
  map.setView([5.3476, -4.0244], 12); // Abidjan par défaut

  L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
    maxZoom: 19,
    subdomains: 'abcd',
    attribution: '&copy; OpenStreetMap &copy; CARTO'
  }).addTo(map);

  var vehicleMarker = null, destMarker = null, routeCasing = null, routeLine = null;

  var vehicleIcon = L.divIcon({ className: '', html: '<div class="veh-dot"></div>', iconSize: [20, 20], iconAnchor: [10, 10] });
  var destIcon = L.divIcon({ className: '', html: '<div class="dest-dot"></div>', iconSize: [18, 18], iconAnchor: [9, 9] });

  window.NEXDRIVE = {
    update: function (data) {
      try {
        var v = data.vehicle;
        if (v) {
          var pos = [v.latitude, v.longitude];
          if (vehicleMarker) vehicleMarker.setLatLng(pos);
          else vehicleMarker = L.marker(pos, { icon: vehicleIcon, zIndexOffset: 1000 }).addTo(map);
        }

        if (data.destination) {
          var d = [data.destination.latitude, data.destination.longitude];
          if (destMarker) destMarker.setLatLng(d);
          else destMarker = L.marker(d, { icon: destIcon }).addTo(map);
        }

        var route = data.route || [];
        if (route.length > 1) {
          if (routeCasing) { map.removeLayer(routeCasing); routeCasing = null; }
          if (routeLine) { map.removeLayer(routeLine); routeLine = null; }
          // Double tracé : contour sombre puis trait vert, comme un GPS.
          routeCasing = L.polyline(route, { color: '#0F5132', weight: 11, opacity: .35, lineJoin: 'round', lineCap: 'round' }).addTo(map);
          routeLine = L.polyline(route, { color: '#22C55E', weight: 6, opacity: 1, lineJoin: 'round', lineCap: 'round' }).addTo(map);
        }

        // Premier affichage : on cadre tout l'itinéraire. Ensuite on suit le véhicule.
        if (data.fit && (route.length > 1 || (vehicleMarker && destMarker))) {
          var bounds = route.length > 1
            ? L.latLngBounds(route)
            : L.latLngBounds([vehicleMarker.getLatLng(), destMarker.getLatLng()]);
          map.fitBounds(bounds, { padding: [60, 90] });
        } else if (data.follow && vehicleMarker) {
          map.panTo(vehicleMarker.getLatLng(), { animate: true, duration: .6 });
        } else if (data.fit && vehicleMarker) {
          map.setView(vehicleMarker.getLatLng(), 15);
        }
      } catch (e) {
        send('error');
      }
    }
  };

  send('ready');
})();
</script>
</body>
</html>`;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#EAE7E1', overflow: 'hidden' },
  web: { flex: 1, backgroundColor: 'transparent' },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.92)',
    paddingHorizontal: 30,
  },
  overlayTitle: { fontSize: 17, fontWeight: 'bold', color: colors.textPrimary, marginBottom: 6 },
  overlayText: { marginTop: 10, color: colors.textSecondary, fontSize: 14, textAlign: 'center' },
});
