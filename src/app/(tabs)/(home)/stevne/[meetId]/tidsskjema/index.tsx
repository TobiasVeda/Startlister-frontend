import React, {useMemo, useState} from "react";
import {router, Stack, useLocalSearchParams} from "expo-router";
import {Text, SectionList, View, FlatList} from "react-native";
import {apiSchedule} from "@/constants/backendEndpoints";
import {ActivityIndicator, Appbar, useTheme} from "react-native-paper";
import {ExpandableListItem} from "@/components/ExpandableListItem";
import {Collapsible} from "@/components/Collapsible";
import {useLazyFetch} from "@/hooks/useLazyFetch";
import {keySchedule} from "@/constants/storageKeys";
import AppHeader from "@/components/AppHeader";
import ExpandableSectionList from "@/components/ExpandableSectionList";

export interface Session {
    name:string;
    start:string;
    end:string;
    disciplines:Discipline[];
}
export interface Discipline {
    name:string;
    start:string;
    heats:Heat[];
}
export interface Heat {
    number:number;
    start:string;
}

export default function Index() {
    const { meetId } = useLocalSearchParams<{meetId:string}>();
    const theme = useTheme();
    const [isLoading, setIsLoading] = useState(true);
    const [schedule, setSchedule] = useLazyFetch<Session[]>(
        `${keySchedule}/${meetId}`,
        `${apiSchedule}/${meetId}`,
        [],
        setIsLoading
    );
    const [allExpanded, setAllExpanded] = useState<boolean>(true);

    const DATA = useMemo(() => {
        return schedule.map((x, i) => {
            return {
                title: x.name,
                subtitle: x.start,
                data: x.disciplines
            }
        });
    }, [schedule])
    
    
    const renderSession = (item:Discipline) => {
        return (
            <ExpandableListItem
                title={item.name}
                rightText={item.start}
            >
                {item.heats.map((x:Heat, i:number)=> (
                    <View style={{justifyContent: "space-between", flexDirection: "row"}}>
                        <Text style={{color: theme.colors.onPrimary}}>Heat {x.number}</Text>
                        <Text style={{color: theme.colors.onPrimary}}>{x.start}</Text>
                    </View>
                ))}
            </ExpandableListItem>
        );
    };
    
    return (
        <>
            <AppHeader
                pageHeader={"Tidsskjema"}
                isLoading={isLoading}
                headerButtons={[
                    {
                        icon: allExpanded ?  "unfold-less-horizontal" : "unfold-more-horizontal",
                        onClick: ()=> setAllExpanded(!allExpanded)
                    },
                ]}
            />
            <ExpandableSectionList
                data={DATA}
                renderItem={renderSession}
                allExpanded={allExpanded}
                bottomOffset={100}
                showSection
                defaultSectionTitle={"Ingen tidsskjema enda"}
            />
        </>
    );
}