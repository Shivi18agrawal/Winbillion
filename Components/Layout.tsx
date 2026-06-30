    import React, { useEffect, useState, createContext, useContext } from "react";
    import { SafeAreaView, ScrollView, StyleSheet, View } from "react-native";
    import Header from "./Header";
    import SpotCards from "./SpotCards";
    import { useSafeAreaInsets } from "react-native-safe-area-context";
    
    import BottomBar from "./BottomBar";
    import AsyncStorage from "@react-native-async-storage/async-storage";

    import { DrawerActions, useNavigation } from "@react-navigation/native";
    import {CompositeNavigationProp, NavigationProp,} from "@react-navigation/native";
    import { DrawerNavigationProp,} from "@react-navigation/drawer";
    import { NativeStackNavigationProp,} from "@react-navigation/native-stack";

    import { RootStackParamList } from "../navigation/types";

    // 💡 Combine Stack + Drawer navigation
    type LayoutNavProps = CompositeNavigationProp<DrawerNavigationProp<RootStackParamList>,
    NativeStackNavigationProp<RootStackParamList>
    >;

    type LayoutProps = {
    children: React.ReactNode;
    // showNotification?: boolean;
    };
export const FavoritesContext = createContext<{
  favorites: number[];
  saveFavorites: (ids: number[]) => Promise<void>;
  showFavorites: boolean;
  toggleShowFavorites: () => void;
} | null>(null);

    const Layout = ({ children = false }: LayoutProps) => {
      const insets = useSafeAreaInsets();
    const navigation = useNavigation<LayoutNavProps>();
    const [favorites, setFavorites] = useState<number[]>([]);
const [showFavorites, setShowFavorites] = useState(false);

// useEffect(() => {
//   const loadFavorites = async () => {
//     const saved = await AsyncStorage.getItem("favorites");
//     if (saved) setFavorites(JSON.parse(saved));
//   };
//   loadFavorites();
// }, []);

const saveFavorites = async (newFavorites: number[]) => {
  setFavorites(newFavorites);
  await AsyncStorage.setItem("favorites", JSON.stringify(newFavorites));
};

 const toggleShowFavorites = () => setShowFavorites(prev => !prev);
    return (
        <FavoritesContext.Provider
      value={{ favorites, saveFavorites, showFavorites, toggleShowFavorites }}
    >

        <SafeAreaView style={styles.container}>
        <Header
          onFavoriteToggle={toggleShowFavorites}
          showFavorites={showFavorites}
          backgroundColor="#0C1C3C"
        />
        <SpotCards />

        <View style={{ flex: 1, paddingBottom: insets.bottom }}>
          {children}
        </View>
        {/* <FloatingWhatsAppButton /> */}
        {/* <BottomBar navigation={navigation} /> */}
        </SafeAreaView>
        </FavoritesContext.Provider>
    );
    };

    const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#000" },
    
    });

    export default Layout;
