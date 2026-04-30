// 129a2907257649bcd33abe6938e20891

import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  Alert,
  Dimensions,
  StyleSheet,
} from "react-native";
import axios from "axios";
import * as Location from "expo-location";
import Animated, {
  FadeInDown,
  useSharedValue,
  useAnimatedProps,
  withTiming,
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Circle } from "react-native-svg";
import { BarChart } from "react-native-chart-kit";

const API_KEY = "129a2907257649bcd33abe6938e20891";

// 🎯 Animated Circle
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const RiskMeter = ({ risk }: { risk: number }) => {
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withTiming(risk, { duration: 1000 });
  }, [risk]);

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset:
      circumference - (circumference * progress.value) / 100,
  }));

  return (
    <View style={{ alignItems: "center", marginVertical: 20 }}>
  
  {/* CIRCLE CONTAINER */}
  <View style={{ position: "relative", width: 150, height: 150 }}>
    
    <Svg width={150} height={150}>
      <Circle
        cx="75"
        cy="75"
        r={radius}
        stroke="rgba(255,255,255,0.2)"
        strokeWidth={10}
        fill="none"
      />

      <AnimatedCircle
        cx="75"
        cy="75"
        r={radius}
        stroke="#00e6e6"
        strokeWidth={10}
        fill="none"
        strokeDasharray={circumference}
        animatedProps={animatedProps}
        strokeLinecap="round"
      />
    </Svg>

    {/* CENTER TEXT */}
    <View
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: 150,
        height: 150,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <Text style={{ color: "#fff", fontSize: 24, fontWeight: "700" }}>
        {risk}%
      </Text>
    </View>
  </View>

  {/* BOTTOM LABEL */}
  <Text style={{ color: "#fff", fontSize: 18, marginTop: 1,fontWeight: "700"  }}>
    Risk Meter
  </Text>

</View>
  );
};

export default function AlertsScreen() {
  const [loading, setLoading] = useState(true);
  const [location, setLocation] = useState<any>(null);
  const [city, setCity] = useState("Fetching...");
  const [riskParts, setRiskParts] = useState({
    temp: 0,
    rain: 0,
    wind: 0,
  });
  const [risk, setRisk] = useState(0);
  const [values, setValues] = useState({
    temp: 0,
    rain: 0,
    wind: 0,
  });

  const bgColors: [string, string] = ["#141e30", "#243b55"];

  // 📍 LOCATION
  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {
        Alert.alert("Permission needed");
        return;
      }

      const loc = await Location.getCurrentPositionAsync({});
      setLocation(loc.coords);

      const address = await Location.reverseGeocodeAsync(loc.coords);
      if (address.length > 0) {
        setCity(`${address[0].city}, ${address[0].region}`);
      }
    })();
  }, []);

  useEffect(() => {
    if (location) fetchWeather();
  }, [location]);

  // 🌦 WEATHER FETCH
  const fetchWeather = async () => {
    try {
      const url = `https://api.openweathermap.org/data/2.5/weather?lat=${location.latitude}&lon=${location.longitude}&appid=${API_KEY}&units=metric`;

      const res = await axios.get(url);
      const data = res.data;

      const temp = data.main.temp;
      const rain = data.rain?.["1h"] || 0;
      const wind = data.wind.speed;

      setValues({ temp, rain, wind });

      // 🌡 TEMP RISK
      let tempRisk =
        temp < 10 ? 5 :
        temp < 20 ? 10 :
        temp < 30 ? 15 :
        temp < 35 ? 25 :
        temp < 40 ? 35 : 45;

      // 🌧 RAIN RISK
      let rainRisk =
        rain === 0 ? 0 :
        rain < 1 ? 5 :
        rain < 3 ? 15 :
        rain < 6 ? 30 : 45;

      // 🌪 WIND RISK
      let windRisk =
        wind < 4 ? 0 :
        wind < 8 ? 8 :
        wind < 13 ? 18 :
        wind < 18 ? 28 : 44;

        // 4 0
        // 8 8
        // 13 18
        // 18 28 44

      const totalRisk = Math.min(tempRisk + rainRisk + windRisk, 100);

      setRiskParts({ temp: tempRisk, rain: rainRisk, wind: windRisk });
      setRisk(totalRisk);
    } catch (err) {
      console.log("Weather API error:", err);
    } finally {
      setLoading(false);
    }
  };

  if (!location || loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  const getPrecautions = () => {
  const tips: string[] = [];

  // 🌡 TEMPERATURE
  if (riskParts.temp >= 35) {
    tips.push("🔥 Avoid going outside in peak heat");
    tips.push("💧 Stay hydrated and wear light clothes");
  } else if (riskParts.temp >= 20) {
    tips.push("🌤 Stay hydrated during warm weather");
  }

  // 🌧 RAIN
  if (riskParts.rain >= 30) {
    tips.push("🌧 Avoid waterlogged roads");
    tips.push("⚠️ Risk of flooding in low areas");
  } else if (riskParts.rain >= 10) {
    tips.push("☔ Carry umbrella, roads may be slippery");
  }

  // 🌪 WIND
  if (riskParts.wind >= 25) {
    tips.push("🌪 Stay indoors, strong winds detected");
    tips.push("🚫 Avoid trees, poles, and loose structures");
  } else if (riskParts.wind >= 10) {
    tips.push("💨 Be cautious of strong gusts");
  }

  // ✅ NORMAL
  if (tips.length === 0) {
    tips.push("✅ Weather is safe. No major precautions needed.");
  }

  return tips;
};

  return (
    <LinearGradient colors={bgColors} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <Text style={{ color: "#fff", fontSize: 26 }}>
          🌦 Weather Intelligence
        </Text>

        <Text style={{ color: "#ccc", marginBottom: 10 }}>
          📍 {city}
        </Text>

        {/* 🎯 Risk Meter */}
        <RiskMeter risk={risk} />

        {/* 📊 BAR GRAPH */}
        <Text style={{ color: "#fff", marginTop: 20,fontSize: 18 }}>
          📊 Risk Breakdown
        </Text>

        <BarChart
          data={{
            labels: ["Temp", "Rain", "Wind"],
            datasets: [
              {
                data: [
                  riskParts.temp,
                  riskParts.rain,
                  riskParts.wind,
                ],
              },
            ],
          }}
          width={Dimensions.get("window").width - 40}
          height={220}
          fromZero
          showValuesOnTopOfBars
          yAxisLabel=""
          yAxisSuffix="%"
          chartConfig={{
            backgroundGradientFrom: " rgba(65, 69, 65, 0)",  //1e2923
            backgroundGradientTo: "#05060500",  //08130D
            decimalPlaces: 0,
            color: () => "#e5ff00", //00e6e6
          }}
          style={{ marginVertical: 10, borderRadius: 15 }}
        />

        {/* 📦 INFO CARDS */}
        <View style={styles.cardContainer}>
          <Animated.View entering={FadeInDown} style={styles.card}>
            <Text style={styles.title}>🌡 Temp</Text>
            <Text style={styles.value}>{values.temp}°C</Text>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(100)} style={styles.card}>
            <Text style={styles.title}>🌧 Rain</Text>
            <Text style={styles.value}>{values.rain} mm</Text>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(200)} style={styles.card}>
            <Text style={styles.title}>🌪 Wind</Text>
            <Text style={styles.value}>{values.wind} m/s</Text>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(300)} style={styles.card}>
            <Text style={styles.title}>⚠️ Risk</Text>
            <Text style={styles.value}>{risk}%</Text>
          </Animated.View>
        </View>


        {/* 🚨 PRECAUTIONS */}
<Text style={{ color: "#fff", marginTop: 20, fontSize: 18 }}>
  🚨 Safety Advice
</Text>

<View
  style={{
    backgroundColor: "rgba(255,255,255,0.1)",
    padding: 15,
    borderRadius: 15,
    marginTop: 10,
  }}
>
  {getPrecautions().map((tip, index) => (
    <Text key={index} style={{ color: "#fff", marginBottom: 5 }}>
      {tip}
    </Text>
  ))}
</View>

      </ScrollView>
    </LinearGradient>
  );
}

// 🎨 CLEAN STYLES (TYPE SAFE)
const styles = StyleSheet.create({
  cardContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  card: {
    flexBasis: "48%",
    backgroundColor: "rgba(255,255,255,0.1)",
    padding: 15,
    borderRadius: 15,
    marginBottom: 10,
  },

  title: {
    color: "#ccc",
  },

  value: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
  },
});






















// import React, { useEffect, useState } from "react";
// import { View, Text, ScrollView, ActivityIndicator } from "react-native";
// import axios from "axios";

// const API_KEY = "129a2907257649bcd33abe6938e20891"; // 🔴 PUT YOUR KEY HERE

// type AlertItem = {
//   id: string;
//   type: "rain" | "heatwave" | "cyclone" | "normal";
//   title: string;
//   message: string;
// };

// export default function AlertsScreen() {
//   const [loading, setLoading] = useState(true);
//   const [alerts, setAlerts] = useState<AlertItem[]>([]);

//   // 📍 Virar coordinates
//   const LAT = 19.4559;
//   const LON = 72.8114;

//   useEffect(() => {
//     fetchWeather();
//   }, []);

// const fetchWeather = async () => {
//   try {
//     setLoading(true);

//     const url =
//       `https://api.openweathermap.org/data/2.5/weather` +
//       `?lat=${LAT}&lon=${LON}&appid=${API_KEY}&units=metric`;

//     const res = await axios.get(url);
//     const data = res.data;

//     const generatedAlerts: AlertItem[] = [];

//     const temp = data.main.temp;
//     const rain = data.rain?.["1h"] || 0;
//     const wind = data.wind.speed;

//     // 🎯 RISK CALCULATION
//     let riskScore = 0;

//     // 🌡 Temperature Risk
//     let tempRisk = 0;
//     if (temp >= 40) tempRisk = 40;
//     else if (temp >= 35) tempRisk = 20;

//     // 🌧 Rain Risk
//     let rainRisk = 0;
//     if (rain > 5) rainRisk = 40;
//     else if (rain > 2) rainRisk = 25;

//     // 🌪 Wind Risk
//     let windRisk = 0;
//     if (wind > 15) windRisk = 30;
//     else if (wind > 8) windRisk = 15;

//     riskScore = tempRisk + rainRisk + windRisk;

//     if (riskScore > 100) riskScore = 100;

//     // 📊 SHOW ALL CONDITIONS (ALWAYS)
//     generatedAlerts.push({
//       id: "temp",
//       type: "heatwave",
//       title: "🌡 Temperature",
//       message: `${temp}°C (Risk: ${tempRisk}%)`,
//     });

//     generatedAlerts.push({
//       id: "rain",
//       type: "rain",
//       title: "🌧 Rainfall",
//       message: `${rain} mm/hr (Risk: ${rainRisk}%)`,
//     });

//     generatedAlerts.push({
//       id: "wind",
//       type: "cyclone",
//       title: "🌪 Wind Speed",
//       message: `${wind} m/s (Risk: ${windRisk}%)`,
//     });

//     // 🧠 FINAL STATUS
//     let status = "Normal";
//     if (riskScore > 60) status = "High Risk";
//     else if (riskScore > 30) status = "Moderate Risk";

//     generatedAlerts.push({
//       id: "final",
//       type: "normal",
//       title: "📊 Overall Risk",
//       message: `${riskScore}% → ${status}`,
//     });

//     setAlerts(generatedAlerts);
//   } catch (err) {
//     console.log("Weather API error:", err);
//   } finally {
//     setLoading(false);
//   }
// };

//   if (loading) {
//     return (
//       <View style={{ flex: 1, justifyContent: "center" }}>
//         <ActivityIndicator size="large" />
//         <Text style={{ textAlign: "center", marginTop: 10 }}>
//           Fetching live weather...
//         </Text>
//       </View>
//     );
//   }

//   return (
//     <ScrollView style={{ flex: 1, padding: 15 }}>
//       <Text style={{ fontSize: 22, fontWeight: "bold", marginBottom: 10 }}>
//         ⚠️ Live Weather Alerts (Virar)
//       </Text>

//       {alerts.map((item) => (
//         <View
//           key={item.id}
//           style={{
//             padding: 15,
//             marginBottom: 10,
//             borderRadius: 12,
//             backgroundColor:
//               item.type === "rain"
//                 ? "#cfe9ff"
//                 : item.type === "heatwave"
//                 ? "#ffe1b3"
//                 : item.type === "cyclone"
//                 ? "#ffd1d1"
//                 : "#e6ffe6",
//           }}
//         >
//           <Text style={{ fontSize: 18, fontWeight: "bold" }}>
//             {item.title}
//           </Text>
//           <Text style={{ marginTop: 5 }}>{item.message}</Text>
//         </View>
//       ))}
//     </ScrollView>
//   );
// }