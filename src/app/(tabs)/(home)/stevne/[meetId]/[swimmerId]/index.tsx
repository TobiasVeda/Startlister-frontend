import {router, useLocalSearchParams} from "expo-router";
import AppHeader from "@/components/AppHeader";
import React, {useMemo, useState} from "react";
import SmallListItem from "@/components/SmallListItem";
import {constructSearchParams} from "@/utils/requestUtils";
import {ListItem} from "@/components/ListItem";
import {useLazyFetch} from "@/hooks/useLazyFetch";
import {keySwimmerDetails} from "@/constants/storageKeys";
import {apiStartlists, apiSwimmerDetails} from "@/constants/backendEndpoints";
import {Discipline} from "@/app/(tabs)/(home)/stevne/[meetId]/startlister";
import {SectionHeader} from "@/components/SectionHeader";
import {ResultItem} from "@/components/ResultItem";
import {FlatList, View, Text} from "react-native";
import DetailsCard from "@/components/MeetDetails";
import {useTheme} from "react-native-paper";

export interface SwimmerDetails {
	swimmerName:string;
	swimmerClub:string;
	swimmerYear:string;
	starts:Start[];
}
export interface Start {
	name:string;
	heat:number;
	lane:number;
	regTime:string;
	startTime:string;
	result?:Result;
}
export interface Result {
	resTime:string;
	diff:string;
	points:number;
	class:string;
	place:number;
	prize:boolean;
}

export default function Index() {
	const { meetId, swimmerId } = useLocalSearchParams<{meetId:string, swimmerId:string}>();
	const [isLoading, setIsLoading] = useState(true);
	const [details, setDetails] = useLazyFetch<SwimmerDetails>(
		`${keySwimmerDetails}/${meetId}/${swimmerId}`,
		`${apiSwimmerDetails}/${meetId}/${swimmerId}`,
		{
			swimmerName: "svømmer",
			swimmerClub: "klubb",
			swimmerYear: "år",
			starts: []
		},
		setIsLoading
	);
	const theme = useTheme();
	
	const DATA = useMemo(()=> {
		return details.starts;
	}, [details]);
	
	return (
		<>
			<AppHeader
				pageHeader={"Utøver"}
				isLoading={isLoading}
			/>
			
			<FlatList 
				data={DATA}
				renderItem={({item})=>(
					<>
						<SectionHeader title={item.name} rightText={item.startTime} />
						<ResultItem
							heat={item.heat}
							lane={item.lane}
							registeredTime={item.regTime}
							resultTime={item.result?.resTime}
							points={item.result?.points}
							class={item.result?.class}
							place={item.result?.place}
							prize={item.result?.prize}
							diff={item.result?.diff}
						>
							<Text style={{color: theme.colors.onPrimary}}>Mellomtider Coming Soon™</Text>
						</ResultItem>
					</>
				)}
				ListHeaderComponent={()=>(
					<DetailsCard
						icon={"account-outline"}
						header={details.swimmerName}
						entries={[
							[{th: `${details.swimmerClub} · ${details.swimmerYear}`}]
						]}
					/>
				)}
				ListFooterComponent={()=>(
					<>
						<SectionHeader title={`Lister for ${details.swimmerName}`} />
						<ListItem title={"Startlister"} href={`/stevne/${meetId}/startlister/${constructSearchParams([{key: "swimmerId", value: `${swimmerId}`}])}`}/>
						<ListItem title={"Heatlister"} href={`/stevne/${meetId}/heatlister/${constructSearchParams([{key: "swimmerId", value: `${swimmerId}`}])}`}/>
						<ListItem title={"Resultater"} href={`/stevne/${meetId}/resultater/${constructSearchParams([{key: "swimmerId", value: `${swimmerId}`}])}`}/>
						<ListItem title={"Finalelister"} href={`/stevne/${meetId}/finalelister/${constructSearchParams([{key: "swimmerId", value: `${swimmerId}`}])}`}/>
					</>
				)}
				contentContainerStyle={{paddingTop: 0, paddingBottom: 100}}
			/>
			

			
			</>

	);
}