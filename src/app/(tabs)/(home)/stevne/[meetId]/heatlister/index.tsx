import React, {useEffect, useMemo, useRef, useState} from "react";
import {router, Stack, useLocalSearchParams} from "expo-router";
import {Text, View, SectionList, FlatList} from "react-native";
import {useAsync} from "@/hooks/useAsync";
import { apiHeatlists } from "@/constants/backendEndpoints";
import Fetch from "@/utils/Fetch";
import {ActivityIndicator, Appbar, Searchbar} from "react-native-paper";
import HeatBlock from "@/components/HeatBlock";
import {Collapsible} from "@/components/Collapsible";
import {constructSearchParams} from "@/utils/requestUtils";
import {useLazyFetch} from "@/hooks/useLazyFetch";
import {keyHeatlists} from "@/constants/storageKeys";
import LoadingBar from "@/components/LoadingBar";
import AppHeader from "@/components/AppHeader";
import FloatingTitle from "@/components/FloatingTitle";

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
    const [currentDiscipline, setCurrentDiscipline] = useState<string>("");
    
    const filterHeats = (search:string, heats:Heat[]) => {
        return heats.filter((x) => {
            
        })
    };
    const hasQuery = (search:string, starts:Start[]) => {
        return starts.filter((x) => {
            return JSON.stringify(x).toLowerCase().includes(search.toLowerCase());
        });
    };
    
    const DATA = useMemo(() => {
        
        const disciplineFilter = heatlists.filter((x:Discipline) => {
            return x.name.toLowerCase().includes(search.toLowerCase());
        });
        // Match with a discipline name, return all heats in matched discipline
        if (disciplineFilter.length > 0) {
            return disciplineFilter;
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
        return heatFilter;
        
    }, [heatlists, search]);
    
    

    const renderDiscipline = (discipline:Discipline) => {
        return (
                <Collapsible 
                    title={discipline.name} 
                    rightText={`${discipline.startTime === "-" ? "" : discipline.startTime}`}
                    defaultExpanded={!!swimmerId || !!clubId}
                >
                    {discipline.heats.map((x:Heat, i) => (
                        <HeatBlock heat={x} />
                    ))}
                </Collapsible>
        )
    }
    
    const backAction = () => {
        if (router.canGoBack()) {
            router.back();
        } else if (swimmerId && clubId)  {
            router.dismissTo(`/stevne/${meetId}/klubber/${clubId}/${swimmerId}`);
        } else if (clubId) {
            router.dismissTo(`/stevne/${meetId}/klubber/${clubId}`);
        } else {
            router.dismissTo(`/stevne/${meetId}`)
        }
    }

    const updateCurrentDiscipline = useRef((info:any) => {
        const topmost:Discipline = info.viewableItems[0].item;
        setCurrentDiscipline(topmost.name);
    });

    return (
        <>
            <AppHeader 
                backAction={backAction}
                pageHeader={pageHeader}
                searchPlaceholder={"Søk i heatlister"}
                searchValue={search}
                onSearchChange={setSearch}
                isLoading={isLoading}            
            />
            <FloatingTitle text={currentDiscipline}/>
            <FlatList
                data={DATA}
                keyExtractor={(item, index) => index.toString()}
                renderItem={({item}) => renderDiscipline(item)}
                onViewableItemsChanged={updateCurrentDiscipline.current}
                contentContainerStyle={{paddingTop: 50, paddingBottom: 100}}
            />
            
        </>
    );
}