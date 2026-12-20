import {View, Text, Platform} from "react-native";
import {Stack} from "expo-router";
import React from "react";


export default function Index() {
	
	return (
		<View>
			<Stack.Screen
				options={{
					headerShown: true,
					}}
			>
				<Stack.Title>Personvernerklæring</Stack.Title>
				<Stack.Screen.BackButton displayMode="minimal">Gå tilbake</Stack.Screen.BackButton>
			</Stack.Screen>
			
			
			
			<Text>Personvernerklæring Coming Soon™</Text>
			
		</View>
	);
}