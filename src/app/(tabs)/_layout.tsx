import {Stack, Tabs} from "expo-router";
import React from "react";
import {ThemeProvider} from "@/contexts/ThemeProvider";
import NavFAB from "@/components/NavFAB";
import {Platform, View} from "react-native";
import {NativeTabs} from "expo-router/native-tabs";
import {Icon, useTheme} from "react-native-paper";
import {styles} from "reanimated-color-picker/lib/src/styles";

export default function TabLayout() {
	const theme = useTheme();
	
	const renderNativeTabs = () => {
		return (
			<NativeTabs >
				<NativeTabs.Trigger name="stevne/index">
					<NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
					<NativeTabs.Trigger.Icon
						sf={{ default: 'house', selected: 'house.fill' }}
						md={{ default: 'home', selected: 'home_filled' }}
					/>
				</NativeTabs.Trigger>
				<NativeTabs.Trigger name="stevne/[meetId]/index">
					<NativeTabs.Trigger.Label>Details</NativeTabs.Trigger.Label>
					<NativeTabs.Trigger.Icon sf="house.fill" md="home" />
				</NativeTabs.Trigger>
				<NativeTabs.Trigger name="instillinger/index">
					<NativeTabs.Trigger.Label>Settings</NativeTabs.Trigger.Label>
					<NativeTabs.Trigger.Icon
						sf={{ default: 'gearshape', selected: 'gearshape.fill' }}
						md={{ default: 'settings', selected: 'settings_filled' }}
						// src={require("@/assets/images/android-icon-foreground.png")}
					/>
				</NativeTabs.Trigger>
			</NativeTabs>
		);
	};
	
	const renderWebTabs = () => {
		
		return (
			<Tabs screenOptions={{
				headerShown: false,
				tabBarActiveTintColor: theme.colors.primary,
				tabBarInactiveTintColor: theme.colors.backdrop,
				tabBarStyle: {backgroundColor: theme.colors.surface},
				tabBarLabelStyle: {marginTop: -3}
				
			}}>
				<Tabs.Screen
					name="stevne/index"
					options={{
						title: "Stevneoversikt",
						tabBarIcon: ({ focused }) => <Icon size={26} color={focused ? theme.colors.primary : theme.colors.backdrop} source={focused ? "home" : "home-outline"}/>,
					}}
				/>
				<Tabs.Screen
					name="instillinger/index"
					options={{
						title: "Instillinger",
						tabBarIcon: ({ focused }) => <Icon size={26} color={focused ? theme.colors.primary : theme.colors.backdrop} source={focused ? "cog" : "cog-outline"}/>,
					}}
				/>
			</Tabs>
		);
		
	};
	
	
	
	return (
		<>
			{Platform.OS !== "ios" ? renderWebTabs() : renderNativeTabs()}
			<NavFAB />
		</>
	);
}

