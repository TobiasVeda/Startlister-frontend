import React, {useMemo, useState} from "react";
import {router, Stack, useLocalSearchParams } from "expo-router";
import {Text, View, ScrollView, FlatList} from "react-native";
import {apiClubs} from "@/constants/backendEndpoints";
import {ActivityIndicator, Appbar, Button, SegmentedButtons, useTheme} from "react-native-paper";
import {useLazyFetch} from "@/hooks/useLazyFetch";
import {keyClubs, keyOpenLoginIn} from "@/constants/storageKeys";
import {ExpandableListItem} from "@/components/ExpandableListItem";
import SmallListItem from "@/components/SmallListItem";
import {useStorage} from "@/hooks/useStorage";
import AppHeader from "@/components/AppHeader";

export interface Clubs {
	clubs:Club[];
	stats:Stats
}
export interface Club {
	name:string;
	clubId:number;
}
export interface Stats {
	participantsWomen:string;
	individualStartsWomen:string;
	teamStartsWomen:string;
	participantsMen:string;
	individualStartsMen:string;
	teamStartsMen:string;
	teamStartsMixed:string;
	participants:string;
	individualStarts:string;
	teamStarts:string;
	starts:string;
}

enum Externals {
	livetiming = "livetiming",
	ltmobil = "ltmobil",
	liveswim = "liveswim"
}

enum Lists {
	strykninger = "strykninger",
	visstrykninger = "visstrykninger",
	lagoppsett = "lagoppsett",
	vislagoppsett = "vislagoppsett"
}

export default function Index() {
	const { meetId } = useLocalSearchParams<{meetId:string}>();
	const [preferredSite, setPreferredSite] = useStorage<Externals>(keyOpenLoginIn, Externals.ltmobil);
	const theme = useTheme();
	const [isLoading, setIsLoading] = useState(true);
	const [clubs, setClubs] = useLazyFetch<Clubs>(
		`${keyClubs}/${meetId}`,
		`${apiClubs}/${meetId}`,
		{
			clubs: [],
			stats: {
				participantsWomen: "-",
				individualStartsWomen: "-",
				teamStartsWomen: "-",
				participantsMen: "-",
				individualStartsMen: "-",
				teamStartsMen: "-",
				teamStartsMixed: "-",
				participants: "-",
				individualStarts: "-",
				teamStarts: "-",
				starts: "-"
			}
			},
		setIsLoading
	);
	const [search, setSearch] = useState("");

	const DATA = useMemo(() => {
		return clubs.clubs.filter((x:Club) => {
			return x.name.toLowerCase().includes(search.toLowerCase());

		})
	}, [clubs, search]);

	const redirectUrl = (list:Lists, clubId:number) => {
		
		let listUrl:string = "";

		if (preferredSite == Externals.livetiming) {
			if (list === "strykninger" || list === "lagoppsett" || list === "vislagoppsett") {
				listUrl = list;
			} else if (list === "visstrykninger") {
				listUrl = "innlevertestrykninger";
			}

		} else if (preferredSite == Externals.ltmobil) {
			listUrl = list;
			
		} else if (preferredSite == Externals.liveswim) {
			if (list === "strykninger" || list === "visstrykninger") {
				listUrl = "strykninger";
			} else if (list === "lagoppsett" || list === "vislagoppsett") {
				listUrl = "lagoppsett";
			}
		}
		
		if (preferredSite == Externals.livetiming) {
			return `https://livetiming.medley.no/${listUrl}.aspx?stevnenr=${meetId}&klubbid=${clubId}`;
		} else if (preferredSite == Externals.ltmobil) {
			return `https://ltmobil.medley.no/${listUrl}.aspx?stevnenr=${meetId}&klubbid=${clubId}`;
		} else if (preferredSite == Externals.liveswim) {
			return `https://liveswim.no/${listUrl}/${meetId}`;
		}
		
	}; 

	return (
		<>
			<AppHeader
				pageHeader={"Strykninger & Lagoppsett"}
				searchPlaceholder={"Søk i klubber"}
				onSearchChange={setSearch}
				isLoading={isLoading}
			/>

			<View style={{margin: 1.5}}>
				<View style={{gap: 10, borderRadius: 8, backgroundColor: theme.colors.primary, marginBottom: -25}}>
					<Text style={{color: theme.colors.onPrimary, margin: 4, height: 40}}>
						Åpne i:
					</Text>
				</View>
				<SegmentedButtons
					value={preferredSite}
					onValueChange={setPreferredSite}
					buttons={[
						{
							value: Externals.livetiming,
							label: "Livetiming",
							style: {
								backgroundColor: preferredSite === Externals.livetiming ? theme.colors.secondaryContainer : theme.colors.elevation.level1,
							},
						},
						{
							value: Externals.ltmobil,
							label: "Lt - Mobil",
							style: {
								backgroundColor: preferredSite === Externals.ltmobil ? theme.colors.secondaryContainer : theme.colors.elevation.level1,
							},
						},
						{
							value: Externals.liveswim,
							label: "Liveswim",
							style: {
								backgroundColor: preferredSite === Externals.liveswim ? theme.colors.secondaryContainer : theme.colors.elevation.level1,
							},
						}
					]}
				/>
			</View>
			
			<FlatList 
				data={DATA}
				renderItem={({item}) => (
					<ExpandableListItem title={item.name}>
						<View>
							<SmallListItem squareBottom title={"Strykninger"} externHref={redirectUrl(Lists.strykninger, item.clubId)}/>
							<SmallListItem squareTop squareBottom title={"Vis strykninger"} externHref={redirectUrl(Lists.visstrykninger, item.clubId)}/>
							<SmallListItem squareTop squareBottom title={"Lagoppsett"} externHref={redirectUrl(Lists.lagoppsett, item.clubId)}/>
							<SmallListItem squareTop title={"Vis lagoppsett"} externHref={redirectUrl(Lists.vislagoppsett, item.clubId)}/>
						</View>
					</ExpandableListItem>
				)}
				contentContainerStyle={{paddingBottom: 100}}
				
			/>
		</>
	);
}