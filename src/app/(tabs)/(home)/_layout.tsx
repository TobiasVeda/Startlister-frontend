import {Stack} from "expo-router";
import NavFAB from "@/components/NavFAB";
import NavBar from "@/components/NavBar";
import React from "react";
import {useTheme} from "react-native-paper";


export default function StackLayout() {
	const theme = useTheme();
	
	return (
		<>
			<Stack screenOptions={{ 
					title: "",
					contentStyle: {backgroundColor: theme.colors.elevation.level1}
				}}
			/>
			<NavFAB /> {/*Portal*/}
		</>
	);
}