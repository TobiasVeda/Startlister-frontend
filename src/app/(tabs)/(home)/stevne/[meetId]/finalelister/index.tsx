import React, {useEffect, useMemo, useRef, useState} from "react";
import {router, Stack, useLocalSearchParams} from "expo-router";
import {Text, View, StyleSheet, SectionList, FlatList} from "react-native";
import {apiFinals} from "@/constants/backendEndpoints";
import {ActivityIndicator, Switch, useTheme, Button, Appbar} from "react-native-paper";
import {StartListItem} from "@/components/StartListItem";
import {Collapsible} from "@/components/Collapsible";
import {constructSearchParams} from "@/utils/requestUtils";
import {useLazyFetch} from "@/hooks/useLazyFetch";
import {keyFinals} from "@/constants/storageKeys";
import AppHeader from "@/components/AppHeader";
import FloatingTitle from "@/components/FloatingTitle";
import ReserveFilter from "@/components/ReserveFilter";
import ExpandableSectionList from "@/components/ExpandableSectionList";

export interface Discipline {
    name:string;
    entries:Entry[];
}
export interface Entry {
    rank:string;
    name:string;
    born:string;
    club:string;
    class:string;
    endTime:string;
    comment:string;
}

export default function Index() {
    const { meetId, clubId, swimmerId } = useLocalSearchParams<{meetId:string, clubId?:string, swimmerId?:string}>();
    const theme = useTheme();
    
    const [isLoading, setIsLoading] = useState(true);
    const searchQuery = constructSearchParams([{key: "clubId", value: clubId}, {key: "swimmerId", value: swimmerId}]);
    const [finals, setFinals] = useLazyFetch<Discipline[]>(
        `${keyFinals}/${meetId}/${searchQuery}`,
        `${apiFinals}/${meetId}/${searchQuery}`, 
        [], 
        setIsLoading
    );
    
    const [showDeletions, setShowDeletions] = useState<boolean>(false);
    const [showReserves, setShowReserves] = useState<boolean>(true);
    const [reserveCount, setReserveCount] = useState<number>(2);
    const [search, setSearch] = useState("");
    const [allExpanded, setAllExpanded] = useState<boolean>(true);

    let pageHeader:string = "Finalelister";
    if (clubId) { // If both, club will take priority (API behaviour)
        pageHeader += " for klubb"
    } else if (swimmerId) {
        pageHeader += " for person"
    }
    const ALLRESERVES = 26;
    
    const DATA = useMemo(() => {

        let newFilter:Discipline[] = finals;
        const disciplineFilter:Discipline[] = finals.filter((x:Discipline) => {
            return x.name.toLowerCase().includes(search.toLowerCase());
        });

        if (disciplineFilter.length > 0) {
            newFilter = disciplineFilter;
        }
        
        newFilter = newFilter.flatMap((x:Discipline) => {
            let currReserveCount = 0;
            
            const newEntries = x.entries.filter((y:Entry) => {
                if (!JSON.stringify(y).toLowerCase().includes(search.toLowerCase())) {
                    return false;
                }
                if (y.comment === "Strøket" && !showDeletions) {
                    return false;
                } else if (y.comment === "Reserve") {
                    if (!showReserves) {
                        return false;
                    } else if (currReserveCount >= reserveCount && reserveCount !== ALLRESERVES) {
                        return false;
                    } else {
                        ++currReserveCount;
                        return true;
                    }
                }
                return true;
            })
            
            if (newEntries.length > 0) {
                return {
                    name: x.name,
                    entries: newEntries
                }
            }
            return [];            
        });
        
        return newFilter.map((x, i) => {
            return {
                title: x.name,
                subtitle: "",
                data: x.entries
            }
        });
        
    }, [finals, showDeletions, showReserves, reserveCount, search]);
    
    
    const renderDiscipline = (item:Entry) => {
        return (
            <StartListItem
                number={isNaN(parseInt(item.rank)) ? 0 : parseInt(item.rank)}
                name={item.name}
                club={item.club}
                class={item.class}
                time={item.endTime}
                text={item.comment}
                HC={""}
                p={isNaN(parseInt(item.rank)) || item.comment === "Strøket" || item.comment === "Reserve"}
            />
        );
    };
    
    
    
    return (
        <>
            <AppHeader
                pageHeader={pageHeader}
                searchPlaceholder={"Søk i finalelister"}
                onSearchChange={setSearch}
                isLoading={isLoading}
                headerButtons={[
                    {
                        icon: allExpanded ?  "unfold-less-horizontal" : "unfold-more-horizontal",
                        onClick: ()=> setAllExpanded(!allExpanded)
                    },
                ]}
            />

            <ReserveFilter
                showDeletions={showDeletions}
                onShowDeletionsChange={setShowDeletions}
                showReserves={showReserves}
                onShowReservesChange={setShowReserves}
                reserveCount={reserveCount}
                onReserveCountChange={setReserveCount}
            />
            
            <ExpandableSectionList 
                data={DATA}
                renderItem={renderDiscipline}
                allExpanded={allExpanded}
                topOffset={0}
                bottomOffset={100}
                showSection
                defaultSectionTitle={"Ingen finalelister enda"}
            />
             
        </>
    );
}