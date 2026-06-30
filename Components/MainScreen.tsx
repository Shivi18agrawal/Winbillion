import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";

const MainScreen: React.FC<{
  theme: string;
  setModalVisible: (val: boolean) => void;
  showMenuBar: boolean;
}> = ({ theme, setModalVisible, showMenuBar }) => {
  return (
    <View
      style={[
        styles.container,
        theme === "dark"
          ? styles.darkContainer
          : theme === "light"
          ? styles.lightContainer
          : {},
      ]}
    >
      {/* Bottom Menu Bar */}
      {showMenuBar && (
        <View style={styles.menuBar}>
          <TouchableOpacity style={styles.menuItem}>
            <Icon name="home" size={24} color="#fff" />
            <Text style={styles.menuText}>Home</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.menuItem}>
            <Icon name="star-outline" size={24} color="#fff" />
            <Text style={styles.menuText}>Watchlist</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.menuItem}>
            <Icon name="newspaper" size={24} color="#fff" />
            <Text style={styles.menuText}>News</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.menuItem}>
            <Icon name="bar-chart" size={24} color="#fff" />
            <Text style={styles.menuText}>Markets</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => setModalVisible(true)}
          >
            <Icon name="person" size={24} color="#fff" />
            <Text style={styles.menuText}>Profile</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 10, // Reduced padding to remove unnecessary space
  },
  darkContainer: {
    backgroundColor: "#121212",
  },
  lightContainer: {
    backgroundColor: "#f5f5f5",
  },
  menuBar: {
    position: "absolute",
    bottom: 0,
    flexDirection: "row",
    justifyContent: "space-around",
    width: "100%",
    backgroundColor: "#000",
    paddingVertical: 10,
  },
  menuItem: {
    alignItems: "center",
  },
  menuText: {
    color: "#fff",
    fontSize: 12,
    marginTop: 2,
  },
});

export default MainScreen;
