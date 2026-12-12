import {router, useLocalSearchParams} from "expo-router";
import AppHeader from "@/components/AppHeader";
import React, {useState} from "react";
import SmallListItem from "@/components/SmallListItem";
import {constructSearchParams} from "@/utils/requestUtils";
import {ListItem} from "@/components/ListItem";


export default function Index() {
	const { meetId, clubId, swimmerId } = useLocalSearchParams<{meetId:string, clubId:string, swimmerId:string}>();
	const [isLoading, setIsLoading] = useState(true);
	
	const name = "Svømmer"

	const backAction = () => {
		if (router.canGoBack()) {
			router.back();
		} else {
			router.dismissTo(`/stevne/${meetId}/klubber/${clubId}`);
		}
	}
	
	return (
		<>
			<AppHeader
				backAction={backAction}
				pageHeader={"Stevnedetaljer"}
				isLoading={isLoading}
			/>

			{true && <ListItem title={`Startlister for ${name}`} href={`/stevne/${meetId}/startlister/${constructSearchParams([{key: "swimmerId", value: `${swimmerId}`}])}`}/>}
			{true && <ListItem title={`Heatlister for ${name}`} href={`/stevne/${meetId}/heatlister/${constructSearchParams([{key: "swimmerId", value: `${swimmerId}`}])}`}/>}
			{true && <ListItem title={`Resultater for ${name}`} href={`/stevne/${meetId}/resultater/${constructSearchParams([{key: "swimmerId", value: `${swimmerId}`}])}`}/>}
			{true && <ListItem title={`Finalelister for ${name}`} href={`/stevne/${meetId}/finalelister/${constructSearchParams([{key: "swimmerId", value: `${swimmerId}`}])}`}/>}
		</>

	);
}