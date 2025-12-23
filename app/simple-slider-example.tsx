import React, { useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import Slider from "@react-native-community/slider";

export default function SimpleSliderExample() {
  const [age, setAge] = useState(20);
  const [height, setHeight] = useState(170);
  const [weight, setWeight] = useState(70);

  return (
    <View style={styles.container}>
      <View style={styles.sliderContainer}>
        <Text style={styles.label}>Age: {age}</Text>
        <Slider
          style={styles.slider}
          minimumValue={10}
          maximumValue={80}
          step={1}
          value={age}
          onValueChange={setAge}
          minimumTrackTintColor="#007AFF"
          maximumTrackTintColor="#ccc"
          thumbTintColor="#007AFF"
        />
      </View>

      <View style={styles.sliderContainer}>
        <Text style={styles.label}>Height: {height} cm</Text>
        <Slider
          style={styles.slider}
          minimumValue={120}
          maximumValue={220}
          step={1}
          value={height}
          onValueChange={setHeight}
          minimumTrackTintColor="#007AFF"
          maximumTrackTintColor="#ccc"
          thumbTintColor="#007AFF"
        />
      </View>

      <View style={styles.sliderContainer}>
        <Text style={styles.label}>Weight: {weight} kg</Text>
        <Slider
          style={styles.slider}
          minimumValue={30}
          maximumValue={150}
          step={1}
          value={weight}
          onValueChange={setWeight}
          minimumTrackTintColor="#007AFF"
          maximumTrackTintColor="#ccc"
          thumbTintColor="#007AFF"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#f5f5f5",
  },
  sliderContainer: {
    marginBottom: 30,
  },
  label: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 10,
    textAlign: "center",
    color: "#333",
  },
  slider: {
    width: "100%",
    height: 40,
  },
});
