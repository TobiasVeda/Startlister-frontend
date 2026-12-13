import {Stack} from "expo-router";
import NavFAB from "@/components/NavFAB";
import NavBar from "@/components/NavBar";
import React from "react";


export default function StackLayout() {
	
	return (
		<>
			<Stack screenOptions={{ title: "" }}/>
			<NavFAB /> {/*Portal*/}
		</>
	);
}