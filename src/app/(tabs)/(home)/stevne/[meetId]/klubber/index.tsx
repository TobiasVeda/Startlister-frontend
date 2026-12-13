import React, {useMemo, useState} from "react";
import {router, Stack, useLocalSearchParams, usePathname} from "expo-router";
import {Text, View, ScrollView, FlatList, SectionList} from "react-native";
import {useAsync} from "@/hooks/useAsync";
import {ListItem} from "@/components/ListItem";
import {apiClubs} from "@/constants/backendEndpoints";
import {ActivityIndicator, Appbar} from "react-native-paper";
import Fetch from "@/utils/Fetch";
import {useLazyFetch} from "@/hooks/useLazyFetch";
import {keyClubs} from "@/constants/storageKeys";
import AppHeader from "@/components/AppHeader";
import DetailsCard from "@/components/MeetDetails";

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

export default function Index() {
    const { meetId } = useLocalSearchParams<{meetId:string}>();
    const path = usePathname();
    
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
        return [{
            title: "",
            data: clubs.clubs.filter((x:Club) => {
                return x.name.toLowerCase().includes(search.toLowerCase());

            })
        }]
    }, [clubs, search]);

    return (
        <>
            <AppHeader
                backAction={() => router.dismissTo(`/stevne/${meetId}`)}
                pageHeader={"Klubber"}
                searchPlaceholder={"Søk i klubber"}
                searchValue={search}
                onSearchChange={setSearch}
                isLoading={isLoading}
            />
            
            <SectionList 
                sections={DATA}
                renderItem={({item}) => 
                    <ListItem icon={"account-group-outline"} title={item.name} href={`${path}/${item.clubId}`}/>}
                contentContainerStyle={{paddingBottom: 100}}
                renderSectionHeader={({}) => (
                    <DetailsCard
                        icon={"account-group-outline"}
                        header={"Antall deltagere og starter"}
                        entries={[
                            [{th: ""}, {th: "Detlagere"}, {th: "Ind. start"}, {th: "Lag start"}],
                            [{th: "Jenter"}, {td: clubs.stats.participantsWomen}, {td: clubs.stats.individualStartsWomen}, {td: clubs.stats.teamStartsWomen}],
                            [{th: "Gutter"}, {td: clubs.stats.participantsMen}, {td: clubs.stats.individualStartsMen}, {td: clubs.stats.teamStartsMen}],
                            [{th: "Mixed"}, {td: "-"}, {td: "-"}, {td: clubs.stats.teamStartsMixed}],
                            [{th: "Totalt"}, {td: clubs.stats.participants}, {td: clubs.stats.individualStarts}, {td: clubs.stats.teamStarts}]
                        ]}
                    />
                )}
                
            />
        </>
    );
}