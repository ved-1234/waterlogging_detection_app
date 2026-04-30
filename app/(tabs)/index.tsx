import * as Location from "expo-location";
import { collection, getDocs } from "firebase/firestore";
import React, { useEffect, useRef, useState } from "react";
import {Alert,Text, View, ActivityIndicator, StyleSheet,} from "react-native";
import MapView, { Polygon } from "react-native-maps";
import { LinearGradient } from "expo-linear-gradient";
import { db } from "../../firebase";

type LatLng = {
  latitude: number;
  longitude: number;
};

type Zone = {
  lat: number;
  lng: number;
  risk: "high" | "moderate" | "low";
};

export default function Index() {
  const [location, setLocation] = useState<LatLng | null>(null);
  const [zones, setZones] = useState<Zone[]>([]);
  const [riskLevel, setRiskLevel] = useState("LOW");
  const [city, setCity] = useState("Fetching...");
  const [nearbyCount, setNearbyCount] = useState(0);

  // ✅ REAL WEATHER STATE
  const [weather, setWeather] = useState({
    temp: "--",
    rain: 0,
    wind: "--",
  });

  const alertedZones = useRef<Set<string>>(new Set());

  // 🔥 WEATHER FUNCTION
  const API_KEY = "129a2907257649bcd33abe6938e20891";

  const fetchWeather = async (lat: number, lon: number) => {
    try {
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
      );

      const data = await res.json();

      setWeather({
        temp: data.main?.temp ?? "--",
        rain: data.rain?.["1h"] ?? 0,
        wind: data.wind?.speed ?? "--",
      });
    } catch (err) {
      console.log("Weather error:", err);
    }
  };


  
  // 📍 LOCATION + WEATHER
  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") return;

      const loc = await Location.getCurrentPositionAsync({});

      const coords = {
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      };

      setLocation(coords);

      // ✅ CALL WEATHER API
      fetchWeather(coords.latitude, coords.longitude);

      const addr = await Location.reverseGeocodeAsync(loc.coords);
      if (addr.length > 0) {
        setCity(`${addr[0].district}, ${addr[0].city}`);
      }
    })();
  }, []);

  
  // ☁️ FIREBASE
  useEffect(() => {
    const fetchZones = async () => {
      const snap = await getDocs(collection(db, "risk_zones"));
      const data: Zone[] = snap.docs.map((doc) => {
        const d = doc.data();
        return {
          lat: d.lat ?? d.latitude,
          lng: d.lng ?? d.longitude,
          risk: d.risk ?? "low",
        };
      });
      setZones(data);
    };
    fetchZones();
  }, []);

  // 📏 DISTANCE
  const getDistance = (
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ) => {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) ** 2;

    return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
  };


useEffect(() => {
  if (!location || zones.length === 0) return;

  let highest: "low" | "moderate" | "high" = "low";
  let isInsideRiskZone = false;
  let count = 0;

  zones.forEach((z) => {
    const d = getDistance(
      location.latitude,
      location.longitude,
      z.lat,
      z.lng
    );

    if (d < 0.5) {
      count++;
      isInsideRiskZone = true;

      if (z.risk === "high") {
        highest = "high";
      } else if (z.risk === "moderate" && highest !== "high") {
        highest = "moderate";
      }
    }
  });
  setNearbyCount(count);
  setRiskLevel(highest.toUpperCase());

  // ✅ ONLY ONE ALERT EVER
  if (
    isInsideRiskZone &&
    !alertedZones.current.has("global")
  ) {
    Alert.alert(
      "⚠️ Risk Alert",
      `You are in a ${highest.toUpperCase()} risk zone`
    );

    alertedZones.current.add("global");
  }
}, [location, zones]);



  // 🧠 PRECAUTIONS
  const getAdvice = () => {
    if (riskLevel === "HIGH")
      return "🚨 Avoid this area. High flood risk.";
    if (riskLevel === "MODERATE")
      return "⚠️ Be careful. Waterlogging possible.";
    return "✅ Area safe. No major risk.";
  };

  if (!location) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  const riskColor =
    riskLevel === "HIGH"
      ? "#ff4d4d"
      : riskLevel === "MODERATE"
      ? "#ffa500"
      : "#2ecc71";

  return (
    <View style={{ flex: 1 }}>
      {/* MAP */}
      <MapView
        style={{ flex: 1 }}
        initialRegion={{
          latitude: location.latitude,
          longitude: location.longitude,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        }}
        showsUserLocation
      >
        {zones.map((zone, index) => {
          const radius =
            zone.risk === "high"
              ? 0.005
              : zone.risk === "moderate"
              ? 0.0035
              : 0.002;

          const points: LatLng[] = [];
          const steps = 40;

          for (let i = 0; i < steps; i++) {
            const angle = (i * 2 * Math.PI) / steps;

            points.push({
              latitude: zone.lat + radius * Math.cos(angle),
              longitude: zone.lng + radius * Math.sin(angle),
            });
          }

          return (
            <Polygon
              key={index}
              coordinates={points}
              strokeWidth={0}
              fillColor={
                zone.risk === "high"
                  ? "rgba(255,0,0,0.25)"
                  : zone.risk === "moderate"
                  ? "rgba(255,165,0,0.2)"
                  : "rgba(0,255,0,0.15)"
              }
            />
          );
        })}
      </MapView>

      {/* TOP */}
      <LinearGradient
        colors={["rgba(0,0,0,0.7)", "transparent"]}
        style={styles.topOverlay}
      />

      <Text style={styles.location}>📍 {city}</Text>

      <View style={[styles.badge, { backgroundColor: riskColor }]}>
        <Text style={styles.badgeText}>{riskLevel}</Text>
      </View>

      {/* BOTTOM PANEL */}
      <View style={styles.bottom}>
        <Text style={styles.title}>🌊 Smart Flood Dashboard</Text>

        <Text style={styles.subtitle}>{getAdvice()}</Text>

        {/* STATS */}
        <View style={styles.row}>
          <Text style={styles.stat}>📍 {nearbyCount} zones</Text>
          <Text style={styles.stat}>⚠️ {riskLevel}</Text>
        </View>

        {/* 🌦 REAL WEATHER */}
        <View style={styles.row}>
          <Text style={styles.card}>🌡 {weather.temp}°C</Text>
          <Text style={styles.card}>🌧 {weather.rain}mm</Text>
          <Text style={styles.card}>🌪 {weather.wind} m/s</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  loader: { flex: 1, justifyContent: "center", alignItems: "center" },

  topOverlay: {
    position: "absolute",
    top: 0,
    width: "100%",
    height: 120,
  },

  location: {
    position: "absolute",
    top: 60,
    left: 15,
    color: "#fff",
    fontSize: 16,
  },

  badge: {
    position: "absolute",
    top: 60,
    right: 15,
    padding: 10,
    borderRadius: 20,
  },

  badgeText: {
    color: "#fff",
    fontWeight: "700",
  },

  bottom: {
    position: "absolute",
    bottom: 20,
    left: 15,
    right: 15,
    backgroundColor: "rgba(0,0,0,0.7)",
    padding: 20,
    borderRadius: 25,
  },

  title: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
  },

  subtitle: {
    color: "#ccc",
    marginTop: 5,
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },

  stat: {
    color: "#fff",
  },

  card: {
    color: "#fff",
    backgroundColor: "rgba(255,255,255,0.1)",
    padding: 8,
    borderRadius: 10,
  },
});