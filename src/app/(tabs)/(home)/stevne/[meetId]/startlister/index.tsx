import React, {useMemo, useRef, useState} from "react";
import {router, Stack, useLocalSearchParams} from "expo-router";
import {Text, SectionList, View, StyleSheet, FlatList, ScrollView} from "react-native";
import {useAsync} from "@/hooks/useAsync";
import {apiStartlists} from "@/constants/backendEndpoints";
import {StartListItem} from "@/components/StartListItem";
import {Collapsible} from "@/components/Collapsible";
import CollapsibleSecondary from "@/components/CollapsibleSecondary";
import FloatingToggle from "@/components/FloatingToggle";
import {constructSearchParams} from "@/utils/requestUtils";
import {useLazyFetch} from "@/hooks/useLazyFetch";
import {keyStartlists} from "@/constants/storageKeys";
import AppHeader from "@/components/AppHeader";
import FloatingTitle from "@/components/FloatingTitle";

export interface Discipline {
    name:string;
    starts:Start[];
}
export interface Start {
    rank:number;
    name:string;
    born:string;
    club:string;
    class:string;
    regTime:string;
    HC:string;
    percent:string;
    heat:number;
    lane:number;
}

export interface DisciplineClass {
    name:string;
    class:Class[];
}
export interface Class {
    name:string;
    starts:Start[];
}

export default function Index() {
    const [isLoading, setIsLoading] = useState(true);
    const { meetId, clubId, swimmerId } = useLocalSearchParams<{meetId:string, clubId?:string, swimmerId?:string}>();
    const searchQuery = constructSearchParams([{key: "clubId", value: clubId}, {key: "swimmerId", value: swimmerId}]);
    const [startlists, setStartlists] = useLazyFetch<Discipline[]>(
        `${keyStartlists}/${meetId}/${searchQuery}`,
        `${apiStartlists}/${meetId}/${searchQuery}`,
        [],
        setIsLoading
    );
    const [groupByClass, setGroupByClass] = useState<boolean>(false);
    const [search, setSearch] = useState("");
    let pageHeader:string = "Startlister";
    if (clubId) {
        pageHeader += " for klubb"
    } else if (swimmerId) {
        pageHeader += " for person"
    }
    const [currentDiscipline, setCurrentDiscipline] = useState<string>("")
    
    const DATA_NO_CLASS:Discipline[] = useMemo(() => {

        const disciplineFilter = startlists.filter((x:Discipline) => {
            return x.name.toLowerCase().includes(search.toLowerCase());
        });
        // Match with a discipline name, return all heats in matched discipline
        if (disciplineFilter.length > 0) {
            return disciplineFilter;
        }

        const startFilter:Discipline[] = startlists.flatMap((x:Discipline) => {

            const newStarts:Start[] = x.starts.filter((y:Start) => {
                return JSON.stringify(y).toLowerCase().includes(search.toLowerCase());
            })
            // Only keep a discipline if it contains any heats after filtering
            if (newStarts.length > 0) {
                return {
                    ...x,
                    starts: newStarts,
                }
            }
            return [];
        });
        
        return startFilter;
        
    }, [startlists, search]);

    const DATA_CLASS:DisciplineClass[] = useMemo(() => {

        return startlists.map((x:Discipline) => {
            const starts = new Map<string, Start[]>();
            
            for (let i = 0; i < x.starts.length; i++) {
                starts.set(x.starts[i].class, [
                    ...starts.get(x.starts[i].class) ?? [],
                    x.starts[i]
                ])
            }

            let a:Class[] = [];
            for (const [key, value] of starts) {
                a.push({
                    name: key,
                    starts: value
                })
            }
            
            return {
                name: x.name,
                class: a
            }
        });

    }, [startlists]);
    
    
    const DATA_CLASS_FILTERED:DisciplineClass[] = useMemo(() => {
        
        if (!groupByClass) {
            return DATA_CLASS;
        }
        
        const disciplineFilter:DisciplineClass[] = DATA_CLASS.filter((x:DisciplineClass) => {
            return x.name.toLowerCase().includes(search.toLowerCase());
        });
        if (disciplineFilter.length > 0) {
            return disciplineFilter;
        }

        
        const classFilter:DisciplineClass[] = DATA_CLASS.flatMap((x:DisciplineClass) => {
            
            const newClasses:Class[] = x.class.filter((y:Class) => {
                return y.name.toLowerCase().includes(search.toLowerCase());
            });
            if (newClasses.length > 0) {
                return {
                    ...x,
                    class: newClasses
                }
            }
            return [];
        });
        if (classFilter.length > 0) {
            return classFilter;
        }
        
        
        const startFilter:DisciplineClass[] = DATA_CLASS.flatMap((x:DisciplineClass) => {
            
            const newClasses:Class[] = x.class.flatMap((y:Class) => {
                const newStarts = y.starts.filter((z:Start) => {
                    return JSON.stringify(z).toLowerCase().includes(search.toLowerCase());
                })
                if (newStarts.length > 0) {
                    return {
                        ...y,
                        starts: newStarts
                    }
                }
                return [];
            });

            if (newClasses.length > 0) {
                return {
                    ...x,
                    class: newClasses
                }
            }
            return [];
        });
        return startFilter;
    }, [startlists, search, groupByClass]);
    
    
    
    const renderNoClass = (item:Discipline) => {
        return(
            <Collapsible title={item.name} defaultExpanded={!!swimmerId || !!clubId}>
                {/*<FlatList */}
                {/*    data={item.starts}*/}
                {/*    renderItem={({item})=>(*/}
                {/*        <StartListItem*/}
                {/*            number={item.rank}*/}
                {/*            name={item.name}*/}
                {/*            club={item.club}*/}
                {/*            class={item.class}*/}
                {/*            time={item.regTime}*/}
                {/*            text={"Heat: " + item.heat + ", Bane: " + item.lane}*/}
                {/*            HC={item.HC !== "" ? `${item.HC} ${parseInt(item.percent)}%` : ""}*/}
                {/*        />*/}
                {/*    )}*/}
                {/*/>*/}
                {item.starts.map((x:Start, i:number) => (
                    <StartListItem
                        number={x.rank}
                        name={x.name}
                        club={x.club}
                        class={x.class}
                        time={x.regTime}
                        text={"Heat: " + x.heat + ", Bane: " + x.lane}
                        HC={x.HC !== "" ? `${x.HC} ${parseInt(x.percent)}%` : ""}
                    />
                ))}
            </Collapsible>
            
        );
    }
    const renderClass = (item:DisciplineClass, i:number) => {
        
        return(
            <Collapsible title={item.name}>
                {item.class.map((x:Class, j:number) => (
                    <CollapsibleSecondary title={x.name}>
                        {x.starts.map((y:Start, k:number) => (
                            <StartListItem
                                number={k}
                                name={y.name}
                                club={y.club}
                                class={""}
                                time={y.regTime}
                                text={"Heat: " + y.heat + ", Bane: " + y.lane}
                                HC={y.HC !== "" ? `${y.HC} ${parseInt(y.percent)}%` : ""}
                            />
                        ))}
                    </CollapsibleSecondary>
                ))}
            </Collapsible>
        );
    };

    const updateCurrentDiscipline = useRef((info:any) => {
        const topmost:Discipline = info.viewableItems[0].item;
        setCurrentDiscipline(topmost.name);
    });

    return (
        <>
            <AppHeader
                pageHeader={pageHeader}
                searchPlaceholder={"Søk i startlister"}
                onSearchChange={setSearch}
                isLoading={isLoading}
            />
            <FloatingTitle text={currentDiscipline}/>
            <FloatingToggle text={"Vis klassevis"} value={groupByClass} onValueChange={setGroupByClass} />
            
            {!groupByClass && (
                <FlatList 
                    data={DATA_NO_CLASS}
                    renderItem={({item}) => renderNoClass(item)}
                    onViewableItemsChanged={updateCurrentDiscipline.current}
                    contentContainerStyle={{paddingTop: 50, paddingBottom: 100}}
                />
            )}
            {groupByClass && (
                <FlatList
                    data={DATA_CLASS_FILTERED}
                    renderItem={({item, index}) => renderClass(item, index)}
                    onViewableItemsChanged={updateCurrentDiscipline.current}
                    contentContainerStyle={{paddingTop: 50, paddingBottom: 100}}
                />
            )}

            
        </>
    );
}