import React, {useMemo, useRef, useState} from "react";
import {router, useLocalSearchParams} from "expo-router";
import {Text, SectionList, View, StyleSheet, FlatList} from "react-native";
import {apiResults} from "@/constants/backendEndpoints";
import {StartListItem} from "@/components/StartListItem";
import FloatingToggle from "@/components/FloatingToggle";
import {Collapsible} from "@/components/Collapsible";
import CollapsibleSecondary from "@/components/CollapsibleSecondary";
import {constructSearchParams} from "@/utils/requestUtils";
import {useLazyFetch} from "@/hooks/useLazyFetch";
import {keyResults} from "@/constants/storageKeys";
import AppHeader from "@/components/AppHeader";
import FloatingTitle from "@/components/FloatingTitle";
import ExpandableSectionList from "@/components/ExpandableSectionList";


export interface Discipline {
    name:string;
    results:Result[];
}
export interface Result {
    place:number;
    price:string;
    name:string;
    born:string;
    class:string;
    club:string;
    endTime:string;
    points:number;
    HC:string;
    percent:string;
    reaction:string;
}

export interface DisciplineClass {
    name:string;
    class:Class[];
}
export interface Class {
    name:string;
    results:Result[];
}

export default function Index() {
    const { meetId, clubId, swimmerId } = useLocalSearchParams<{meetId:string, clubId?:string, swimmerId?:string}>();
    const [isLoading, setIsLoading] = useState(true);
    const searchQuery = constructSearchParams([{key: "clubId", value: clubId}, {key: "swimmerId", value: swimmerId}]);
    const [startlists, setStartlists] = useLazyFetch<Discipline[]>(
        `${keyResults}/${meetId}/${searchQuery}`,
        `${apiResults}/${meetId}/${searchQuery}`,
        [],
        setIsLoading
    );
    const [search, setSearch] = useState("");
    
    const [groupByClass, setGroupByClass] = useState<boolean>(true);
    let pageHeader:string = "Resultater";
    if (clubId) {
        pageHeader += " for klubb"
    } else if (swimmerId) {
        pageHeader += " for person"
    }
    const [allExpanded, setAllExpanded] = useState<boolean>(true);


    const DATA_NO_CLASS = useMemo(() => {

        const disciplineFilter = startlists.filter((x:Discipline) => {
            return x.name.toLowerCase().includes(search.toLowerCase());
        });
        // Match with a discipline name, return all heats in matched discipline
        if (disciplineFilter.length > 0) {
            return disciplineFilter.map((x, i) => {
                return {
                    title: x.name,
                    subtitle: "",
                    data: x.results
                }
            });
        }

        const startFilter:Discipline[] = startlists.flatMap((x:Discipline) => {

            const newStarts:Result[] = x.results.filter((y:Result) => {
                return JSON.stringify(y).toLowerCase().includes(search.toLowerCase());
            })
            // Only keep a discipline if it contains any heats after filtering
            if (newStarts.length > 0) {
                return {
                    ...x,
                    results: newStarts,
                }
            }
            return [];
        });
        
        return startFilter.map((x, i) => {
            return {
                title: x.name,
                subtitle: "",
                data: x.results
            }
        });

    }, [startlists, search]);

    const DATA_CLASS = useMemo(() => {

        return startlists.map((x:Discipline) => {
            const startsMap = new Map<string, Result[]>();

            for (let i = 0; i < x.results.length; i++) {
                startsMap.set(x.results[i].class, [
                    ...startsMap.get(x.results[i].class) ?? [],
                    x.results[i]
                ])
            }

            let a:Class[] = [];
            for (const [key, value] of startsMap) {
                a.push({
                    name: key,
                    results: value
                })
            }

            return {
                name: x.name,
                class: a
            }
        });

    }, [startlists]);


    const DATA_CLASS_FILTERED = useMemo(() => {

        if (!groupByClass) {
            return DATA_CLASS.map((x, i) => {
               return {
                   title: x.name,
                   subtitle: "",
                   data: x.class
               } 
            });
        }

        const disciplineFilter:DisciplineClass[] = DATA_CLASS.filter((x:DisciplineClass) => {
            return x.name.toLowerCase().includes(search.toLowerCase());
        });
        if (disciplineFilter.length > 0) {
            return disciplineFilter.map((x, i) => {
                return {
                    title: x.name,
                    subtitle: "",
                    data: x.class
                }
            });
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
            return classFilter.map((x, i) => {
                return {
                    title: x.name,
                    subtitle: "",
                    data: x.class
                }
            });
        }


        const startFilter:DisciplineClass[] = DATA_CLASS.flatMap((x:DisciplineClass) => {

            const newClasses:Class[] = x.class.flatMap((y:Class) => {
                const newStarts = y.results.filter((z:Result) => {
                    return JSON.stringify(z).toLowerCase().includes(search.toLowerCase());
                })
                if (newStarts.length > 0) {
                    return {
                        ...y,
                        results: newStarts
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

        return startFilter.map((x, i) => {
            return {
                title: x.name,
                subtitle: "",
                data: x.class
            }
        });
    }, [startlists, search, groupByClass]);

    
    
    const renderNoClass = (item:Result) => {
        return(
            <StartListItem
                number={item.place}
                name={item.name}
                club={item.club}
                class={item.class}
                time={item.endTime}
                text={""}
                HC={item.HC !== "" ? `${item.HC} ${parseInt(item.percent)}%` : ""}
            />
        );
    }
    const renderClass = (item:Class) => {
        return(
            <CollapsibleSecondary title={item.name} defaultExpanded>
                <FlatList 
                    data={item.results}
                    renderItem={({item, index})=>(
                        <StartListItem
                            number={index+1}
                            name={item.name}
                            club={item.club}
                            class={""}
                            time={item.endTime}
                            text={""}
                            HC={item.HC !== "" ? `${item.HC} ${parseInt(item.percent)}%` : ""}
                            p={item.price === "p"}
                        />
                    )}
                />
            </CollapsibleSecondary>
        );
    };
    
    
    return (
        <>
            <AppHeader
                pageHeader={pageHeader}
                searchPlaceholder={"Søk i resultater"}
                onSearchChange={setSearch}
                isLoading={isLoading}
                headerButtons={[
                    {
                        icon: allExpanded ?  "unfold-less-horizontal" : "unfold-more-horizontal",
                        onClick: ()=> setAllExpanded(!allExpanded)
                    },
                ]}
            />
            
            <FloatingToggle text={"Vis klassevis"} value={groupByClass} onValueChange={setGroupByClass} />
            
            <ExpandableSectionList 
                data={groupByClass ? DATA_CLASS_FILTERED : DATA_NO_CLASS}
                renderItem={groupByClass ? renderClass : renderNoClass}
                allExpanded={allExpanded}
                showSection
                defaultSectionTitle={"Ingen resultater enda"}
                topOffset={50}
                bottomOffset={100}
            />
        </>
    );
}
