import AppHeader from "@/components/AppHeader";
import React from "react";
import {Text} from "react-native";
import {ListItem} from "@/components/ListItem";
import {router, useLocalSearchParams} from "expo-router";
import {SectionHeader} from "@/components/SectionHeader";


export default function Index() {
	const { meetId } = useLocalSearchParams<{meetId:string}>();
	
	return (
		<>
			<AppHeader
				pageHeader={"Livetiming"}
			/>
			<Text>Integrert løsning Coming Soon™</Text>
			<SectionHeader title={"Åpne Livetiming i:"}/>
			<ListItem icon={"open-in-app"} title={"Livetiming - Mobil"} subtitle={`https://ltmobil.medley.no/livetiming.aspx?stevnenr=${meetId}`} externHref={`https://ltmobil.medley.no/livetiming.aspx?stevnenr=${meetId}`}/>
			<ListItem icon={"open-in-app"} title={"Liveswim"} subtitle={`https://www.liveswim.no/livetiming/${meetId}`} externHref={`https://www.liveswim.no/livetiming/${meetId}`}/>
			
			
			{/*<LtLane squareBottom lane={1} name={"Vedå"} club={"Varodd"} class={"Senior"} time={"123"} progress={50} diff={"+50"} >*/}
			{/*	<Text>aaa</Text>*/}
			{/*</LtLane>*/}
		</>
		
	);
}