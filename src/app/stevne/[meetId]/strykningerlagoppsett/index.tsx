import React, {useMemo, useState} from "react";
import {router, Stack, useLocalSearchParams } from "expo-router";
import {Text, View, ScrollView, FlatList} from "react-native";
import {apiClubs} from "@/constants/backendEndpoints";
import {ActivityIndicator, Appbar, Button} from "react-native-paper";
import {useLazyFetch} from "@/hooks/useLazyFetch";
import {keyClubs, keyOpenLoginIn} from "@/constants/storageKeys";
import {ExpandableListItem} from "@/components/ExpandableListItem";
import SmallListItem from "@/components/SmallListItem";
import {useStorage} from "@/hooks/useStorage";
import AppHeader from "@/components/AppHeader";

export interface Club {
	name:string;
	clubId:number;
}

enum Lists {
	strykninger = "strykninger",
	visstrykninger = "visstrykninger",
	lagoppsett = "lagoppsett",
	vislagoppsett = "vislagoppsett"
}

export default function Index() {
	const { meetId } = useLocalSearchParams<{meetId:string}>();
	const [preferredSite, setPreferredSite] = useStorage<number>(keyOpenLoginIn, 1);

	const [isLoading, setIsLoading] = useState(true);
	const [clubs, setClubs] = useLazyFetch<Club[]>(
		`${keyClubs}/${meetId}`,
		`${apiClubs}/${meetId}`,
		[],
		setIsLoading
	);
	const [search, setSearch] = useState("");

	const DATA = useMemo(() => {
		return clubs.filter((x:Club) => {
			return x.name.toLowerCase().includes(search.toLowerCase());

		})
	}, [clubs, search]);

	const redirectUrl = (list:Lists, clubId:number) => {
		
		let listUrl:string = "";

		if (preferredSite == 0) {
			if (list === "strykninger" || list === "lagoppsett" || list === "vislagoppsett") {
				listUrl = list;
			} else if (list === "visstrykninger") {
				listUrl = "innlevertestrykninger";
			}

		} else if (preferredSite == 1) {
			listUrl = list;
			
		} else if (preferredSite == 2) {
			if (list === "strykninger" || list === "visstrykninger") {
				listUrl = "strykninger";
			} else if (list === "lagoppsett" || list === "vislagoppsett") {
				listUrl = "lagoppsett";
			}
		}
		
		if (preferredSite == 0) {
			return `https://livetiming.medley.no/${listUrl}.aspx?stevnenr=${meetId}&klubbid=${clubId}`;
		} else if (preferredSite == 1) {
			return `https://ltmobil.medley.no/${listUrl}.aspx?stevnenr=${meetId}&klubbid=${clubId}`;
		} else if (preferredSite == 2) {
			return `https://liveswim.no/${listUrl}/${meetId}`;
		}
		
	}; 

	return (
		<>
			<AppHeader
				backAction={() => router.dismissTo(`/stevne/${meetId}`)}
				pageHeader={"Strykninger & Lagoppsett"}
				searchPlaceholder={"Søk i klubber"}
				searchValue={search}
				onSearchChange={setSearch}
				isLoading={isLoading}
			/>

			<View style={{flexDirection: "row"}}>
				<Text>Åpne i:</Text>
				<Button
					mode={preferredSite === 0 ? "contained" : "elevated"}
					onPress={() => setPreferredSite(0)}
				>
					Livetiming
				</Button>
				<Button
					mode={preferredSite === 1 ? "contained" : "elevated"}
					onPress={() => setPreferredSite(1)}
				>
					Livetiming - Mobil
				</Button>
				<Button
					mode={preferredSite === 2 ? "contained" : "elevated"}
					onPress={() => setPreferredSite(2)}
				>
					Liveswim
				</Button>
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