import {Stack, Tabs} from "expo-router";
import React from "react";
import {ThemeProvider} from "@/contexts/ThemeProvider";
import NavFAB from "@/components/NavFAB";
import NavBar from "@/components/NavBar";
import {GestureHandlerRootView} from "react-native-gesture-handler";
import {useTheme} from "react-native-paper";
import {View} from "react-native";

function RootStack() {
    const theme = useTheme();

    return (
        <Stack screenOptions={{ headerShown: false, contentStyle: {backgroundColor: theme.colors.elevation.level1} }} />
    );
}

export default function RootLayout() {
    return (
        // includes PaperProvider
        <ThemeProvider>
            <GestureHandlerRootView>
                <View style={{ flex: 1 }}>
                    <RootStack />
                    <NavFAB /> {/*Portal*/}
                </View>
                <NavBar />
            </GestureHandlerRootView>
        </ThemeProvider>
    );
}

