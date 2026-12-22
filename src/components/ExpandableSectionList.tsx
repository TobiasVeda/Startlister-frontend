import {FlatList, ListRenderItem, SectionList, SectionListRenderItem, View} from "react-native";
import {Collapsible} from "@/components/Collapsible";
import React, {useEffect, useRef, useState} from "react";
import {Discipline} from "@/app/(tabs)/(home)/stevne/[meetId]/heatlister";
import {useTheme} from "react-native-paper";
import HeatBlock from "@/components/HeatBlock";

export interface Props {
	data:readonly {title:string, subtitle:string}[];
	renderItem?: (item:any)=>React.ReactElement;
	ListHeaderComponent?: React.JSX.Element | React.ComponentType<any> | undefined;
	ListFooterComponent?: React.JSX.Element | React.ComponentType<any> | undefined;
	
	allExpanded?:boolean;
	topOffset?:number;
	bottomOffset?:number;
	showSection?:boolean;
	defaultSectionTitle?:string;
}

export default function ExpandableSectionList(props:Props) {
	const { data, renderItem=()=>null, ListHeaderComponent, ListFooterComponent, 
		topOffset=0, bottomOffset=0, showSection=false, defaultSectionTitle="", allExpanded=true
	} = props;
	const [current, setCurrent] = useState<string>(defaultSectionTitle);
	const theme = useTheme();
	const offset = showSection ? -44 : 0;

	const updateCurrent = useRef((info:any) => {
		const topmost = info.viewableItems?.[0];
		if (!topmost) {
			setCurrent(defaultSectionTitle);
			return;
		}
		setCurrent(topmost.section?.title ?? defaultSectionTitle);
	});
	
	const [expanded, setExpanded] = useState<Record<string, boolean>>({});

	useEffect(() => {
		const next:Record<string, boolean> = {}
		for (const section of data) {
			next[section.title] = allExpanded;
		}
		setExpanded(next);
	}, [data, allExpanded]);
	
	const expandChange = (key:string) => {
		setExpanded((prev) => ({
			...prev,
			[key]: !expanded[key],
		}));
	};
	
	
	return (
		<>
			{showSection && <View style={{
				// backgroundColor: theme.colors.elevation.level1,
				// backgroundColor: "red",
				borderRadius: 16,
				height: 41.3,
				// marginHorizontal: 2,
				zIndex: 1, 
				marginTop: topOffset,
				marginBottom: -topOffset - 41

			}}>
				<Collapsible title={current} isExpanded={expanded[current]} onStateChange={()=>expandChange(current)} />
			</View>}


			<SectionList
				style={{zIndex: -1}}
				sections={data}
				keyExtractor={(item, index) => item + index}
				renderItem={({item, section:{title}})=>(
					expanded[title] ? renderItem(item) : null
				)}
				ListHeaderComponent={ListHeaderComponent}
				ListFooterComponent={ListFooterComponent}
				contentContainerStyle={{paddingTop: topOffset, paddingBottom: bottomOffset}}
				onViewableItemsChanged={updateCurrent.current}
				renderSectionHeader={({section:{title, subtitle}})=> (
					<Collapsible title={title} rightText={subtitle} isExpanded={expanded[title]} onStateChange={()=>expandChange(title)} />
				)}
			/>
		</>
	);
}