// import * as Location from "expo-location";
// import { collection, getDocs } from "firebase/firestore";
// import React, { useEffect, useRef, useState } from "react";
// import { Alert, Text, View } from "react-native";
// import MapView, { Polygon } from "react-native-maps";
// import { db } from "../../firebase";

// /* TYPES */
// type LatLng = {
//   latitude: number;
//   longitude: number;
// };

// type Zone = {
//   lat: number;
//   lng: number;
//   risk: "high" | "moderate" | "low";
// };

// export default function Index() {
//   const [location, setLocation] = useState<LatLng | null>(null);
//   const [zones, setZones] = useState<Zone[]>([]);
//   const alertedZones = useRef<Set<string>>(new Set());

//   // 📍 LOCATION
//   useEffect(() => {
//     (async () => {
//       const { status } = await Location.requestForegroundPermissionsAsync();

//       if (status !== "granted") {
//         Alert.alert("Permission required", "Enable location access");
//         return;
//       }

//       const loc = await Location.getCurrentPositionAsync({});

//       setLocation({
//         latitude: loc.coords.latitude,
//         longitude: loc.coords.longitude,
//       });
//     })();
//   }, []);

//   // ☁️ FIREBASE DATA
//   useEffect(() => {
//     const fetchZones = async () => {
//       try {
//         const snap = await getDocs(collection(db, "risk_zones"));

//         const data: Zone[] = snap.docs.map((doc) => {
//           const d = doc.data();

//           return {
//             lat: d.lat ?? d.latitude,
//             lng: d.lng ?? d.longitude,
//             risk: d.risk ?? "low",
//           };
//         });

//         setZones(data);
//       } catch (err) {
//         console.log("Firebase error:", err);
//       }
//     };

//     fetchZones();
//   }, []);

//   // 📏 DISTANCE FUNCTION
//   const getDistance = (
//     lat1: number,
//     lon1: number,
//     lat2: number,
//     lon2: number,
//   ) => {
//     const R = 6371;
//     const dLat = ((lat2 - lat1) * Math.PI) / 180;
//     const dLon = ((lon2 - lon1) * Math.PI) / 180;

//     const a =
//       Math.sin(dLat / 2) ** 2 +
//       Math.cos((lat1 * Math.PI) / 180) *
//         Math.cos((lat2 * Math.PI) / 180) *
//         Math.sin(dLon / 2) ** 2;

//     const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
//     return R * c;
//   };

//   // 🚨 ALERT SYSTEM
//   useEffect(() => {
//     if (!location || zones.length === 0) return;

//     zones.forEach((zone) => {
//       const distance = getDistance(
//         location.latitude,
//         location.longitude,
//         zone.lat,
//         zone.lng,
//       );

//       const zoneId = `${zone.lat}-${zone.lng}`;

//       if (
//         distance < 0.5 &&
//         (zone.risk === "high" || zone.risk === "moderate")
//       ) {
//         if (!alertedZones.current.has(zoneId)) {
//           Alert.alert(
//             "⚠️ Waterlogging Alert",
//             `You are near a ${zone.risk.toUpperCase()} risk zone`,
//           );

//           alertedZones.current.add(zoneId);
//         }
//       }
//     });
//   }, [location, zones]);

//   // ⏳ LOADING
//   if (!location) {
//     return (
//       <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
//         <Text>Loading map...</Text>
//       </View>
//     );
//   }

//   return (
//     <MapView
//       style={{ flex: 1 }}
//       initialRegion={{
//         latitude: location.latitude,
//         longitude: location.longitude,
//         latitudeDelta: 0.05,
//         longitudeDelta: 0.05,
//       }}
//       showsUserLocation
//       showsTraffic={false}
//       showsIndoors={false}
//       showsBuildings={false}
//       showsCompass={false}
//       showsScale={false}
//       showsPointsOfInterest={false}
      
//     >
//       {/* 🌊 PROFESSIONAL HEAT ZONES */}
//       {zones.map((zone, index) => {
//         const radius =
//           zone.risk === "high"
//             ? 0.005
//             : zone.risk === "moderate"
//               ? 0.0035
//               : 0.002;

//         const points: LatLng[] = [];
//         const steps = 45;

//         for (let i = 0; i < steps; i++) {
//           const angle = (i * 2 * Math.PI) / steps;

//           points.push({
//             latitude: zone.lat + radius * Math.cos(angle),
//             longitude: zone.lng + radius * Math.sin(angle),
//           });
//         }

//         return (
//           <Polygon
//             key={index}
//             coordinates={points}
//             strokeWidth={0}
//             fillColor={
//                zone.risk === "high"
//                 ? "rgba(255,0,0,0.18)"
//                 : zone.risk === "moderate"
//                 ? "rgba(255,165,0,0.14)"
//                 : "rgba(0,255,0,0.10)"
//             }
            
//           />
//         );
//       })}
//     </MapView>
//   );
// }














// VERSION 2

//import * as Location from "expo-location";
// import { collection, getDocs } from "firebase/firestore";
// import React, { useEffect, useRef, useState } from "react";
// import {
//   Alert,
//   Text,
//   View,
//   ActivityIndicator,
//   StyleSheet,
// } from "react-native";
// import MapView, { Polygon } from "react-native-maps";
// import { db } from "../../firebase";

// /* TYPES */
// type LatLng = {
//   latitude: number;
//   longitude: number;
// };

// type Zone = {
//   lat: number;
//   lng: number;
//   risk: "high" | "moderate" | "low";
// };

// export default function Index() {
//   const [location, setLocation] = useState<LatLng | null>(null);
//   const [zones, setZones] = useState<Zone[]>([]);
//   const [riskLevel, setRiskLevel] = useState("LOW");
//   const alertedZones = useRef<Set<string>>(new Set());

//   // 📍 LOCATION
//   useEffect(() => {
//     (async () => {
//       const { status } = await Location.requestForegroundPermissionsAsync();

//       if (status !== "granted") {
//         Alert.alert("Permission required");
//         return;
//       }

//       const loc = await Location.getCurrentPositionAsync({});

//       setLocation({
//         latitude: loc.coords.latitude,
//         longitude: loc.coords.longitude,
//       });
//     })();
//   }, []);

//   // ☁️ FIREBASE
//   useEffect(() => {
//     const fetchZones = async () => {
//       const snap = await getDocs(collection(db, "risk_zones"));

//       const data: Zone[] = snap.docs.map((doc) => {
//         const d = doc.data();
//         return {
//           lat: d.lat ?? d.latitude,
//           lng: d.lng ?? d.longitude,
//           risk: d.risk ?? "low",
//         };
//       });

//       setZones(data);
//     };

//     fetchZones();
//   }, []);

//   // 📏 DISTANCE
//   const getDistance = (
//     lat1: number,
//     lon1: number,
//     lat2: number,
//     lon2: number,
//   ) => {
//     const R = 6371;
//     const dLat = ((lat2 - lat1) * Math.PI) / 180;
//     const dLon = ((lon2 - lon1) * Math.PI) / 180;

//     const a =
//       Math.sin(dLat / 2) ** 2 +
//       Math.cos((lat1 * Math.PI) / 180) *
//         Math.cos((lat2 * Math.PI) / 180) *
//         Math.sin(dLon / 2) ** 2;

//     const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
//     return R * c;
//   };

//   // 🚨 ALERT + RISK LEVEL
//   useEffect(() => {
//     if (!location || zones.length === 0) return;

//     let highestRisk = "low";

//     zones.forEach((zone) => {
//       const distance = getDistance(
//         location.latitude,
//         location.longitude,
//         zone.lat,
//         zone.lng,
//       );

//       const zoneId = `${zone.lat}-${zone.lng}`;

//       if (distance < 0.5) {
//         // determine highest risk
//         if (zone.risk === "high") highestRisk = "high";
//         else if (zone.risk === "moderate" && highestRisk !== "high")
//           highestRisk = "moderate";

//         if (
//           (zone.risk === "high" || zone.risk === "moderate") &&
//           !alertedZones.current.has(zoneId)
//         ) {
//           Alert.alert(
//             "⚠️ Waterlogging Alert",
//             `You are near a ${zone.risk.toUpperCase()} risk zone`,
//           );

//           alertedZones.current.add(zoneId);
//         }
//       }
//     });

//     setRiskLevel(highestRisk.toUpperCase());
//   }, [location, zones]);

//   if (!location) {
//     return (
//       <View style={styles.loader}>
//         <ActivityIndicator size="large" />
//         <Text>Loading map...</Text>
//       </View>
//     );
//   }

//   return (
//     <View style={{ flex: 1 }}>
//       {/* 🗺 MAP */}
//       <MapView
//         style={{ flex: 1 }}
//         initialRegion={{
//           latitude: location.latitude,
//           longitude: location.longitude,
//           latitudeDelta: 0.05,
//           longitudeDelta: 0.05,
//         }}
//         showsUserLocation
//       >
//         {zones.map((zone, index) => {
//           const radius =
//             zone.risk === "high"
//               ? 0.005
//               : zone.risk === "moderate"
//               ? 0.0035
//               : 0.002;

//           const points: LatLng[] = [];
//           const steps = 40;

//           for (let i = 0; i < steps; i++) {
//             const angle = (i * 2 * Math.PI) / steps;

//             points.push({
//               latitude: zone.lat + radius * Math.cos(angle),
//               longitude: zone.lng + radius * Math.sin(angle),
//             });
//           }

//           return (
//             <Polygon
//               key={index}
//               coordinates={points}
//               strokeWidth={0}
//               fillColor={
//                 zone.risk === "high"
//                   ? "rgba(255,0,0,0.25)"
//                   : zone.risk === "moderate"
//                   ? "rgba(255,165,0,0.2)"
//                   : "rgba(0,255,0,0.15)"
//               }
//             />
//           );
//         })}
//       </MapView>

//       {/* 📍 TOP LEFT */}
//       <View style={styles.topLeft}>
//         <Text style={styles.locationText}>📍 Live Location</Text>
//       </View>

//       {/* ⚠️ TOP RIGHT RISK */}
//       <View style={styles.topRight}>
//         <Text style={styles.riskText}>{riskLevel}</Text>
//       </View>

//       {/* 📊 BOTTOM PANEL */}
//       <View style={styles.bottomCard}>
//         <Text style={styles.title}>🌊 Waterlogging Monitor</Text>

//         <Text style={styles.subtitle}>
//           Stay alert in high-risk flood zones nearby.
//         </Text>

//         <View style={styles.row}>
//           <Text style={styles.badge}>🔴 High</Text>
//           <Text style={styles.badge}>🟠 Moderate</Text>
//           <Text style={styles.badge}>🟢 Low</Text>
//         </View>
//       </View>
//     </View>
//   );
// }

// // 🎨 STYLES
// const styles = StyleSheet.create({
//   loader: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//   },

//   topLeft: {
//     position: "absolute",
//     top: 50,
//     left: 15,
//     backgroundColor: "rgba(0,0,0,0.5)",
//     padding: 10,
//     borderRadius: 10,
//   },

//   locationText: {
//     color: "#fff",
//   },

//   topRight: {
//     position: "absolute",
//     top: 50,
//     right: 15,
//     backgroundColor: "rgba(255,0,0,0.8)",
//     paddingHorizontal: 15,
//     paddingVertical: 8,
//     borderRadius: 20,
//   },

//   riskText: {
//     color: "#fff",
//     fontWeight: "700",
//   },

//   bottomCard: {
//     position: "absolute",
//     bottom: 20,
//     left: 15,
//     right: 15,
//     backgroundColor: "rgba(0,0,0,0.7)",
//     padding: 15,
//     borderRadius: 20,
//   },

//   title: {
//     color: "#fff",
//     fontSize: 18,
//     fontWeight: "700",
//   },

//   subtitle: {
//     color: "#ccc",
//     marginTop: 5,
//   },

//   row: {
//     flexDirection: "row",
//     marginTop: 10,
//     justifyContent: "space-between",
//   },

//   badge: {
//     color: "#fff",
//   },
// });














//VERSION 3
// import * as Location from "expo-location";
// import { collection, getDocs } from "firebase/firestore";
// import React, { useEffect, useRef, useState } from "react";
// import {
//   Alert,
//   Text,
//   View,
//   ActivityIndicator,
//   StyleSheet,
// } from "react-native";
// import MapView, { Polygon } from "react-native-maps";
// import { LinearGradient } from "expo-linear-gradient";
// import { db } from "../../firebase";

// /* TYPES */
// type LatLng = {
//   latitude: number;
//   longitude: number;
// };

// type Zone = {
//   lat: number;
//   lng: number;
//   risk: "high" | "moderate" | "low";
// };

// export default function Index() {
//   const [location, setLocation] = useState<LatLng | null>(null);
//   const [zones, setZones] = useState<Zone[]>([]);
//   const [riskLevel, setRiskLevel] = useState("LOW");
//   const [city, setCity] = useState("Fetching...");
//   const [nearbyCount, setNearbyCount] = useState(0);

//   const alertedZones = useRef<Set<string>>(new Set());

//   // 📍 LOCATION + CITY
//   useEffect(() => {
//     (async () => {
//       const { status } = await Location.requestForegroundPermissionsAsync();

//       if (status !== "granted") {
//         Alert.alert("Permission required");
//         return;
//       }

//       const loc = await Location.getCurrentPositionAsync({});
//       setLocation({
//         latitude: loc.coords.latitude,
//         longitude: loc.coords.longitude,
//       });

//       const address = await Location.reverseGeocodeAsync(loc.coords);
//       if (address.length > 0) {
//         setCity(`${address[0].district}, ${address[0].city}`);
//       }
//     })();
//   }, []);

//   // ☁️ FIREBASE
//   useEffect(() => {
//     const fetchZones = async () => {
//       const snap = await getDocs(collection(db, "risk_zones"));

//       const data: Zone[] = snap.docs.map((doc) => {
//         const d = doc.data();
//         return {
//           lat: d.lat ?? d.latitude,
//           lng: d.lng ?? d.longitude,
//           risk: d.risk ?? "low",
//         };
//       });

//       setZones(data);
//     };

//     fetchZones();
//   }, []);

//   // 📏 DISTANCE
//   const getDistance = (
//     lat1: number,
//     lon1: number,
//     lat2: number,
//     lon2: number,
//   ) => {
//     const R = 6371;
//     const dLat = ((lat2 - lat1) * Math.PI) / 180;
//     const dLon = ((lon2 - lon1) * Math.PI) / 180;

//     const a =
//       Math.sin(dLat / 2) ** 2 +
//       Math.cos((lat1 * Math.PI) / 180) *
//         Math.cos((lat2 * Math.PI) / 180) *
//         Math.sin(dLon / 2) ** 2;

//     const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
//     return R * c;
//   };

//   // 🚨 ALERT + UI DATA
//   useEffect(() => {
//     if (!location || zones.length === 0) return;

//     let highestRisk = "low";
//     let count = 0;

//     zones.forEach((zone) => {
//       const distance = getDistance(
//         location.latitude,
//         location.longitude,
//         zone.lat,
//         zone.lng,
//       );

//       if (distance < 0.5) {
//         count++;

//         if (zone.risk === "high") highestRisk = "high";
//         else if (zone.risk === "moderate" && highestRisk !== "high")
//           highestRisk = "moderate";

//         const zoneId = `${zone.lat}-${zone.lng}`;

//         if (
//           (zone.risk === "high" || zone.risk === "moderate") &&
//           !alertedZones.current.has(zoneId)
//         ) {
//           Alert.alert(
//             "⚠️ Waterlogging Alert",
//             `You are near a ${zone.risk.toUpperCase()} risk zone`,
//           );

//           alertedZones.current.add(zoneId);
//         }
//       }
//     });

//     setNearbyCount(count);
//     setRiskLevel(highestRisk.toUpperCase());
//   }, [location, zones]);

//   if (!location) {
//     return (
//       <View style={styles.loader}>
//         <ActivityIndicator size="large" />
//         <Text>Loading...</Text>
//       </View>
//     );
//   }

//   // 🎨 Dynamic color
//   const riskColor =
//     riskLevel === "HIGH"
//       ? "#ff4d4d"
//       : riskLevel === "MODERATE"
//       ? "#ffa500"
//       : "#2ecc71";

//   return (
//     <View style={{ flex: 1 }}>
//       {/* 🗺 MAP */}
//       <MapView
//         style={{ flex: 1 }}
//         initialRegion={{
//           latitude: location.latitude,
//           longitude: location.longitude,
//           latitudeDelta: 0.05,
//           longitudeDelta: 0.05,
//         }}
//         showsUserLocation
//       >
//         {zones.map((zone, index) => {
//           const radius =
//             zone.risk === "high"
//               ? 0.005
//               : zone.risk === "moderate"
//               ? 0.0035
//               : 0.002;

//           const points: LatLng[] = [];

//           for (let i = 0; i < 40; i++) {
//             const angle = (i * 2 * Math.PI) / 40;
//             points.push({
//               latitude: zone.lat + radius * Math.cos(angle),
//               longitude: zone.lng + radius * Math.sin(angle),
//             });
//           }

//           return (
//             <Polygon
//               key={index}
//               coordinates={points}
//               strokeWidth={0}
//               fillColor={
//                 zone.risk === "high"
//                   ? "rgba(255,0,0,0.25)"
//                   : zone.risk === "moderate"
//                   ? "rgba(255,165,0,0.2)"
//                   : "rgba(0,255,0,0.15)"
//               }
//             />
//           );
//         })}
//       </MapView>

//       {/* 🌈 TOP GRADIENT */}
//       <LinearGradient
//         colors={["rgba(0,0,0,0.7)", "transparent"]}
//         style={styles.topOverlay}
//       />

//       {/* 📍 LOCATION */}
//       <View style={styles.topLeft}>
//         <Text style={styles.locationText}>📍 {city}</Text>
//       </View>

//       {/* ⚠️ RISK BADGE */}
//       <View style={[styles.topRight, { backgroundColor: riskColor }]}>
//         <Text style={styles.riskText}>{riskLevel}</Text>
//       </View>

//       {/* 📊 BOTTOM GLASS CARD */}
//       <View style={styles.bottomCard}>
//         <Text style={styles.title}>🌊 Flood Risk Monitor</Text>

//         <Text style={styles.subtitle}>
//           {riskLevel === "HIGH"
//             ? "🚨 High risk nearby. Avoid this area."
//             : riskLevel === "MODERATE"
//             ? "⚠️ Moderate risk. Stay cautious."
//             : "✅ Area is safe currently."}
//         </Text>

//         <View style={styles.statsRow}>
//           <View style={styles.statBox}>
//             <Text style={styles.statValue}>{nearbyCount}</Text>
//             <Text style={styles.statLabel}>Zones Nearby</Text>
//           </View>

//           <View style={styles.statBox}>
//             <Text style={styles.statValue}>{riskLevel}</Text>
//             <Text style={styles.statLabel}>Risk Level</Text>
//           </View>
//         </View>
//       </View>
//     </View>
//   );
// }

// // 🎨 STYLES
// const styles = StyleSheet.create({
//   loader: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//   },

//   topOverlay: {
//     position: "absolute",
//     top: 0,
//     left: 0,
//     right: 0,
//     height: 120,
//   },

//   topLeft: {
//     position: "absolute",
//     top: 60,
//     left: 15,
//   },

//   locationText: {
//     color: "#fff",
//     fontSize: 16,
//     fontWeight: "600",
//   },

//   topRight: {
//     position: "absolute",
//     top: 60,
//     right: 15,
//     paddingHorizontal: 15,
//     paddingVertical: 8,
//     borderRadius: 20,
//   },

//   riskText: {
//     color: "#fff",
//     fontWeight: "700",
//   },

//   bottomCard: {
//     position: "absolute",
//     bottom: 20,
//     left: 15,
//     right: 15,
//     backgroundColor: "rgba(0,0,0,0.6)",
//     padding: 20,
//     borderRadius: 25,
//   },

//   title: {
//     color: "#fff",
//     fontSize: 18,
//     fontWeight: "700",
//   },

//   subtitle: {
//     color: "#ccc",
//     marginTop: 5,
//   },

//   statsRow: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     marginTop: 15,
//   },

//   statBox: {
//     alignItems: "center",
//   },

//   statValue: {
//     color: "#fff",
//     fontSize: 20,
//     fontWeight: "700",
//   },

//   statLabel: {
//     color: "#aaa",
//     fontSize: 12,
//   },
// });


















//new <Version>
//import * as Location from "expo-location";
// import { collection, getDocs } from "firebase/firestore";
// import React, { useEffect, useRef, useState } from "react";
// import {
//   Alert,
//   Text,
//   View,
//   ActivityIndicator,
//   StyleSheet,
// } from "react-native";
// import MapView, { Polygon } from "react-native-maps";
// import { LinearGradient } from "expo-linear-gradient";
// import { db } from "../../firebase";

// type LatLng = {
//   latitude: number;
//   longitude: number;
// };

// type Zone = {
//   lat: number;
//   lng: number;
//   risk: "high" | "moderate" | "low";
// };

// export default function Index() {
//   const [location, setLocation] = useState<LatLng | null>(null);
//   const [zones, setZones] = useState<Zone[]>([]);
//   const [riskLevel, setRiskLevel] = useState("LOW");
//   const [city, setCity] = useState("Fetching...");
//   const [nearbyCount, setNearbyCount] = useState(0);

//   // weather-style dummy (can connect later)
//   const [weather, setWeather] = useState({
//     temp: 32,
//     rain: 2,
//     wind: 6,
//   });

//   const alertedZones = useRef<Set<string>>(new Set());

//   // 📍 LOCATION
//   useEffect(() => {
//     (async () => {
//       const { status } = await Location.requestForegroundPermissionsAsync();
//       if (status !== "granted") return;

//       const loc = await Location.getCurrentPositionAsync({});
//       setLocation({
//         latitude: loc.coords.latitude,
//         longitude: loc.coords.longitude,
//       });

//       const addr = await Location.reverseGeocodeAsync(loc.coords);
//       if (addr.length > 0) {
//         setCity(`${addr[0].district}, ${addr[0].city}`);
//       }
//     })();
//   }, []);

//   // ☁️ FIREBASE
//   useEffect(() => {
//     const fetchZones = async () => {
//       const snap = await getDocs(collection(db, "risk_zones"));
//       const data: Zone[] = snap.docs.map((doc) => {
//         const d = doc.data();
//         return {
//           lat: d.lat ?? d.latitude,
//           lng: d.lng ?? d.longitude,
//           risk: d.risk ?? "low",
//         };
//       });
//       setZones(data);
//     };
//     fetchZones();
//   }, []);

//   // 📏 DISTANCE
//   const getDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
//     const R = 6371;
//     const dLat = ((lat2 - lat1) * Math.PI) / 180;
//     const dLon = ((lon2 - lon1) * Math.PI) / 180;

//     const a =
//       Math.sin(dLat / 2) ** 2 +
//       Math.cos((lat1 * Math.PI) / 180) *
//         Math.cos((lat2 * Math.PI) / 180) *
//         Math.sin(dLon / 2) ** 2;

//     return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
//   };

//   // 🚨 LOGIC
//   useEffect(() => {
//     if (!location || zones.length === 0) return;

//     let highest = "low";
//     let count = 0;

//     zones.forEach((z) => {
//       const d = getDistance(
//         location.latitude,
//         location.longitude,
//         z.lat,
//         z.lng
//       );

//       if (d < 0.5) {
//         count++;

//         if (z.risk === "high") highest = "high";
//         else if (z.risk === "moderate" && highest !== "high")
//           highest = "moderate";

//         const id = `${z.lat}-${z.lng}`;
//         if (
//           (z.risk === "high" || z.risk === "moderate") &&
//           !alertedZones.current.has(id)
//         ) {
//           Alert.alert("⚠️ Alert", `Near ${z.risk} risk zone`);
//           alertedZones.current.add(id);
//         }
//       }
//     });

//     setNearbyCount(count);
//     setRiskLevel(highest.toUpperCase());
//   }, [location, zones]);

//   // 🧠 PRECAUTIONS
//   const getAdvice = () => {
//     if (riskLevel === "HIGH")
//       return "🚨 Avoid this area. High flood risk.";
//     if (riskLevel === "MODERATE")
//       return "⚠️ Be careful. Waterlogging possible.";
//     return "✅ Area safe. No major risk.";
//   };

//   if (!location) {
//     return (
//       <View style={styles.loader}>
//         <ActivityIndicator size="large" />
//       </View>
//     );
//   }

//   const riskColor =
//     riskLevel === "HIGH"
//       ? "#ff4d4d"
//       : riskLevel === "MODERATE"
//       ? "#ffa500"
//       : "#2ecc71";

//   return (
//     <View style={{ flex: 1 }}>
//       {/* MAP */}
//       <MapView
//         style={{ flex: 1 }}
//         initialRegion={{
//           latitude: location.latitude,
//           longitude: location.longitude,
//           latitudeDelta: 0.05,
//           longitudeDelta: 0.05,
//         }}
//         showsUserLocation
//       >
//         {zones.map((z, i) => {
//           const points = [];
//           for (let j = 0; j < 40; j++) {
//             const angle = (j * 2 * Math.PI) / 40;
//             points.push({
//               latitude: z.lat + 0.004 * Math.cos(angle),
//               longitude: z.lng + 0.004 * Math.sin(angle),
//             });
//           }

//           return (
//             <Polygon
//               key={i}
//               coordinates={points}
//               fillColor={
//                 z.risk === "high"
//                   ? "rgba(255,0,0,0.3)"
//                   : z.risk === "moderate"
//                   ? "rgba(255,165,0,0.25)"
//                   : "rgba(0,255,0,0.2)"
//               }
//             />
//           );
//         })}
//       </MapView>

//       {/* TOP */}
//       <LinearGradient
//         colors={["rgba(0,0,0,0.7)", "transparent"]}
//         style={styles.topOverlay}
//       />

//       <Text style={styles.location}>📍 {city}</Text>

//       <View style={[styles.badge, { backgroundColor: riskColor }]}>
//         <Text style={styles.badgeText}>{riskLevel}</Text>
//       </View>

//       {/* BOTTOM PANEL */}
//       <View style={styles.bottom}>
//         <Text style={styles.title}>🌊 Smart Flood Dashboard</Text>

//         <Text style={styles.subtitle}>{getAdvice()}</Text>

//         {/* STATS */}
//         <View style={styles.row}>
//           <Text style={styles.stat}>📍 {nearbyCount} zones</Text>
//           <Text style={styles.stat}>⚠️ {riskLevel}</Text>
//         </View>

//         {/* WEATHER STYLE */}
//         <View style={styles.row}>
//           <Text style={styles.card}>🌡 {weather.temp}°C</Text>
//           <Text style={styles.card}>🌧 {weather.rain}mm</Text>
//           <Text style={styles.card}>🌪 {weather.wind}m/s</Text>
//         </View>
//       </View>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   loader: { flex: 1, justifyContent: "center", alignItems: "center" },

//   topOverlay: {
//     position: "absolute",
//     top: 0,
//     width: "100%",
//     height: 120,
//   },

//   location: {
//     position: "absolute",
//     top: 60,
//     left: 15,
//     color: "#fff",
//     fontSize: 16,
//   },

//   badge: {
//     position: "absolute",
//     top: 60,
//     right: 15,
//     padding: 10,
//     borderRadius: 20,
//   },

//   badgeText: {
//     color: "#fff",
//     fontWeight: "700",
//   },

//   bottom: {
//     position: "absolute",
//     bottom: 20,
//     left: 15,
//     right: 15,
//     backgroundColor: "rgba(0,0,0,0.7)",
//     padding: 20,
//     borderRadius: 25,
//   },

//   title: {
//     color: "#fff",
//     fontSize: 18,
//     fontWeight: "700",
//   },

//   subtitle: {
//     color: "#ccc",
//     marginTop: 5,
//   },

//   row: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     marginTop: 10,
//   },

//   stat: {
//     color: "#fff",
//   },

//   card: {
//     color: "#fff",
//     backgroundColor: "rgba(255,255,255,0.1)",
//     padding: 8,
//     borderRadius: 10,
//   },
// });</Version>