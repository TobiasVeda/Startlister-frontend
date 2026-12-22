import {Stack} from "expo-router";
import React from "react";
import {useTheme} from "react-native-paper";


export default function StackLayout() {
	const theme = useTheme();

	return (
		<Stack screenOptions={{
			title: "",
			contentStyle: {backgroundColor: theme.colors.elevation.level1}
		}}
		/>
	);
}