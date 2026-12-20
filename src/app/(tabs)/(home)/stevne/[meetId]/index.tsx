import React, {useState} from "react";
import {ListItem} from "@/components/ListItem";
import {Stack, useLocalSearchParams, usePathname} from "expo-router";
import {ActivityIndicator, Avatar, useTheme, Appbar} from "react-native-paper";
import {useAsync} from "@/hooks/useAsync";
import {apiMeetDetails} from "@/constants/backendEndpoints";
import DetailsCard from "@/components/MeetDetails";
import {DocumentListItem} from "@/components/DocumentListItem";
import {SectionHeader} from "@/components/SectionHeader";
import { router } from "expo-router";
import {View, ScrollView} from "react-native";
import Fetch from "@/utils/Fetch";
import {HeaderBackButton} from "expo-router/react-navigation";
import {useLazyFetch} from "@/hooks/useLazyFetch";
import {keyMeetDetails} from "@/constants/storageKeys";
import LoadingBar from "@/components/LoadingBar";
import AppHeader from "@/components/AppHeader";


export interface MeetDetails {
	data:Data;
	lists:Lists;
	documents:Document[];
}
export interface Data {
	location:string;
	hostClub:string;
	meetName:string;
	from:string;
	to:string;
	numberOfLanes:string;
	poolLength:string;
	poolName:string;
	meetType:string;
	registerDeadline:string;
}
export interface Lists {
	hasStartlist:boolean;
	hasHeatlist:boolean;
	hasResults:boolean;
	hasFinals:boolean;
	hasSchedule:boolean;
	hasClubsSwimmers:boolean;
	hasLogin:boolean;
	hasLivetiming:boolean;
}
export interface Document {
	name:string;
	url:string;
}

export const initialValue: MeetDetails = {
	data: {
		location: "-",
		hostClub: "-",
		meetName: "-",
		from: "-",
		to: "",
		numberOfLanes: "-",
		poolLength: "-",
		poolName: "-",
		meetType: "-",
		registerDeadline: "-",
	},
	lists: {
		hasStartlist: false,
		hasHeatlist: false,
		hasResults: false,
		hasFinals: false,
		hasSchedule: false,
		hasClubsSwimmers: false,
		hasLogin: false,
		hasLivetiming: false,
	},
	documents: [],
};




export default function Index() {
	const { meetId } = useLocalSearchParams<{meetId:string}>();
	const path = usePathname();

	const [isLoading, setIsLoading] = useState(true);
	const [details, setDetails] = useLazyFetch<MeetDetails>(
		`${keyMeetDetails}/${meetId}`, 
		`${apiMeetDetails}/${meetId}`, 
		initialValue, 
		setIsLoading
	);

	const detailsEntries = () => {
		return [
			...(details.data.from === details.data.to ?
					[[{th: "Dato"}, {td: details.data.from}]] :
					[
						[{th: "Dato fra"}, {td: details.data.from}],
						[{th: "Dato til"}, {td: details.data.to}]
					]
			),
			[{th: "Arrangør"}, {td: details.data.hostClub}],
			[{th: "Sted"}, {td: details.data.location}],
			[{th: "Bassengnavn"}, {td: details.data.poolName}],
			[{th: "Antall Baner"}, {td: details.data.numberOfLanes}],
			[{th: "Bassenglengde"}, {td: details.data.poolLength}],
			[{th: "Stevnetype"}, {td: details.data.meetType}],
			[{th: "Påmeldingsfrist"}, {td: details.data.registerDeadline}],
		];
	};
	
	return (
		<>
			<AppHeader
				pageHeader={"Stevnedetaljer"}
				isLoading={isLoading}
			/>
			
			<ScrollView
				contentContainerStyle={{paddingBottom: 100}}
			>
				<DetailsCard 
					icon={"swim"} 
					header={details.data.meetName} 
					entries={detailsEntries()}
				/>

				<SectionHeader title={"Søkbare Lister"}/>
				{details?.lists?.hasStartlist && <ListItem title={"Startlister"} href={`${path}/startlister`}/>}
				{details?.lists?.hasHeatlist && <ListItem title={"Heatlister"} href={`${path}/heatlister`}/>}
				{details?.lists?.hasResults && <ListItem title={"Resultater"} href={`${path}/resultater`}/>}
				{details?.lists?.hasFinals && <ListItem title={"Finalelister"} href={`${path}/finalelister`}/>}
				{details?.lists?.hasSchedule && <ListItem icon={"file-clock-outline"} title={"Tidsskjema"} href={`${path}/tidsskjema`}/>}
				{details?.lists?.hasClubsSwimmers && <ListItem icon={"file-account-outline"} title={"Klubber & Personer"} href={`${path}/klubber`}/>}
				{details?.lists?.hasLogin && <ListItem icon={"file-document-remove-outline"} title={"Strykninger & Lagoppsett"} href={`${path}/strykningerlagoppsett`}/>}
				{details?.lists?.hasLivetiming && <ListItem icon={"timer-outline"} title={"Livetiming"} href={`${path}/livetiming`}/>}

				<SectionHeader title={"Eksterne Dokumenter og Koblinger"}/>
				{details?.documents?.map((x, i:number)=>(
					<ListItem 
						key={"doc"+i} 
						icon={x.url.includes(".xml") || x.url.includes(".lef") ? "xml" : "file-document-outline"} 
						title={x.name} 
						// subtitle={x.url} 
						externHref={x.url}
					/>
				))}

				<SectionHeader title={"Åpne stevne i:"}/>
				<ListItem icon={"open-in-app"} title={"Medley"} 
						  // subtitle={`https://www.medley.no/stevne.aspx?stevneid=${meetId}`} 
						  externHref={`https://www.medley.no/stevne.aspx?stevneid=${meetId}`}/>
				<ListItem icon={"open-in-app"} title={"Livetiming"} 
						  // subtitle={`https://livetiming.medley.no/stevnedetaljer.aspx?stevnenr=${meetId}`} 
						  externHref={`https://livetiming.medley.no/stevnedetaljer.aspx?stevnenr=${meetId}`}/>
				<ListItem icon={"open-in-app"} title={"Livetiming - Mobil"} 
						  // subtitle={`https://ltmobil.medley.no/stevne.aspx?stevnenr=${meetId}`} 
						  externHref={`https://ltmobil.medley.no/stevne.aspx?stevnenr=${meetId}`}/>
				<ListItem icon={"open-in-app"} title={"Liveswim"} 
						  // subtitle={`https://www.liveswim.no/stevne/${meetId}`} 
						  externHref={`https://www.liveswim.no/stevne/${meetId}`}/>
				
			</ScrollView>
		</>
		
	);
}