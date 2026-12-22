import React, {useEffect, useMemo, useRef, useState} from "react";
import {router, Stack, useLocalSearchParams} from "expo-router";
import {Text, View, SectionList, FlatList} from "react-native";
import {useAsync} from "@/hooks/useAsync";
import { apiHeatlists } from "@/constants/backendEndpoints";
import Fetch from "@/utils/Fetch";
import {ActivityIndicator, Appbar, Portal, Searchbar} from "react-native-paper";
import HeatBlock from "@/components/HeatBlock";
import {Collapsible} from "@/components/Collapsible";
import {constructSearchParams} from "@/utils/requestUtils";
import {useLazyFetch} from "@/hooks/useLazyFetch";
import {keyHeatlists} from "@/constants/storageKeys";
import LoadingBar from "@/components/LoadingBar";
import AppHeader from "@/components/AppHeader";
import FloatingTitle from "@/components/FloatingTitle";
import ExpandableSectionList from "@/components/ExpandableSectionList";
import {SectionHeader} from "@/components/SectionHeader";

export interface Discipline {
    name:string,
    startTime:string,
    heats:Heat[]
}
export interface Heat {
    heatNumber:number,
    startTime:string,
    starts:Start[]
}
export interface Start {
    lane:number,
    name:string,
    swimmerId:number,
    club:string,
    clubId:number,
    born:number,
    class:string,
    regTime:string,
    HC:string,
    percent:string,
    text:string
}

export default function Index() {
    const { meetId, clubId, swimmerId } = useLocalSearchParams<{meetId:string, clubId?:string, swimmerId?:string}>();
    const [isLoading, setIsLoading] = useState(true);
    const searchQuery = constructSearchParams([{key: "clubId", value: clubId}, {key: "swimmerId", value: swimmerId}]);
    const [heatlists, setHeatlists] = useLazyFetch<Discipline[]>(
        `${keyHeatlists}/${meetId}/${searchQuery}`,
        `${apiHeatlists}/${meetId}/${searchQuery}`,
        [],
        setIsLoading
    );
    const [search, setSearch] = useState("");
    let pageHeader:string = "Heatlister";
    if (clubId) {
        pageHeader += " for klubb"
    } else if (swimmerId) {
        pageHeader += " for person"
    }
    
    // If the stack button should show "expand all" og "collapse all"
    const [allExpanded, setAllExpanded] = useState<boolean>(true);
    
    const DATA = useMemo(() => {
        
        const disciplineFilter = heatlists.filter((x:Discipline) => {
            return x.name.toLowerCase().includes(search.toLowerCase());
        });
        // Match with a discipline name, return all heats in matched discipline
        if (disciplineFilter.length > 0) {
            return disciplineFilter.map((x, i)=>{
                return {
                    title: x.name,
                    subtitle: x.startTime,
                    data: x.heats
                }
            });
        }
        
        const heatFilter:Discipline[] = heatlists.flatMap((x:Discipline) => {

            const newHeats = x.heats.filter((y) => {
                return JSON.stringify(y).toLowerCase().includes(search.toLowerCase());
            })
            // Only keep a discipline if it contains any heats after filtering
            if (newHeats.length > 0) {
                return {
                    ...x,
                    heats: newHeats,
                }
            }
            return [];
        });
        
        // Return only heats with a match
        return heatFilter.map((x, i)=>{
            return {
                title: x.name,
                subtitle: x.startTime,
                data: x.heats
            }
        });
        
    }, [heatlists, search]);
    

    return (
        <>
            <AppHeader
                pageHeader={pageHeader}
                searchPlaceholder={"Søk i heatlister"}
                onSearchChange={setSearch}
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
                renderItem={(item)=><HeatBlock heat={item} />}
                allExpanded={allExpanded}
                showSection
                defaultSectionTitle={"Ingen heatlister enda"}
            />
            
        </>
    );
}