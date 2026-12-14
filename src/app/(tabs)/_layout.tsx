import {Stack, Tabs} from "expo-router";
import React from "react";
import {ThemeProvider} from "@/contexts/ThemeProvider";
import NavFAB from "@/components/NavFAB";
import {Platform, View} from "react-native";
import { NativeTabs } from 'expo-router/native-tabs';
import {Icon, useTheme} from "react-native-paper";
import {styles} from "reanimated-color-picker/lib/src/styles";



const NativeNavBar = () => {
	const theme = useTheme();

	return (
		<NativeTabs
			tintColor={theme.colors.onSurfaceVariant}
			iconColor={{ default: theme.colors.onSurfaceVariant}}
			labelStyle={{
				default: { color: theme.colors.onSurfaceVariant },
			}}
			backgroundColor={theme.colors.elevation.level2}
			indicatorColor={theme.colors.secondaryContainer}
			rippleColor={theme.colors.inversePrimary}
		>
			<NativeTabs.Trigger name="(home)">
				<NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
				<NativeTabs.Trigger.Icon
					sf={{ default: "house", selected: "house.fill" }}
					md={{ default: "home", selected: "home_filled" }}
				/>
			</NativeTabs.Trigger>
			<NativeTabs.Trigger name="(settings)">
				<NativeTabs.Trigger.Label>Settings</NativeTabs.Trigger.Label>
				<NativeTabs.Trigger.Icon
					sf={{ default: "gearshape", selected: "gearshape.fill" }}
					md={{ default: "settings", selected: "settings" }}
				/>
			</NativeTabs.Trigger>
		</NativeTabs>
	);
};


const JSNavBar = () => {
	const theme = useTheme();

	return (
		<Tabs
			screenOptions={{
				headerShown: false,
				tabBarLabelPosition: "below-icon",
				tabBarActiveTintColor: theme.colors.onSurfaceVariant,
				tabBarInactiveTintColor: theme.colors.onSurfaceVariant,
				tabBarActiveBackgroundColor: theme.colors.secondaryContainer,
				tabBarStyle: {
					backgroundColor: theme.colors.elevation.level2,
					height: 68,
					paddingTop: 4,
					paddingBottom: 8,
				},
				tabBarItemStyle: { 
					borderRadius: 10, 
					marginHorizontal: 8,
					overflow: "hidden",
				},
				tabBarLabelStyle: { fontSize: 12 },
			}}
		>
			<Tabs.Screen
				name="(home)"
				options={{
					title: "Stevneoversikt",
					tabBarIcon: ({ focused, color }) => (
						<Icon size={26} color={color} source={focused ? "home" : "home-outline"} />
					),
				}}
			/>
			<Tabs.Screen
				name="(settings)"
				options={{
					title: "Instillinger",
					tabBarIcon: ({ focused, color }) => (
						<Icon size={26} color={color} source={focused ? "cog" : "cog-outline"} />
					),
				}}
			/>
		</Tabs>
	);
}



export default function TabLayout() {
	return Platform.OS === "web" ? <JSNavBar /> : <NativeNavBar />;
}

