import React, {useMemo, useState} from "react";
import {router, Stack, useLocalSearchParams, usePathname} from "expo-router";
import {Text, View, ScrollView, FlatList} from "react-native";
import {useAsync} from "@/hooks/useAsync";
import {ListItem} from "@/components/ListItem";
import {apiClubs} from "@/constants/backendEndpoints";
import {ActivityIndicator, Appbar} from "react-native-paper";
import Fetch from "@/utils/Fetch";
import {useLazyFetch} from "@/hooks/useLazyFetch";
import {keyClubs} from "@/constants/storageKeys";
import AppHeader from "@/components/AppHeader";

export interface Club {
    name:string;
    clubId:number;
}

export default function Index() {
    const { meetId } = useLocalSearchParams<{meetId:string}>();
    const path = usePathname();
    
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
            
            <FlatList 
                data={DATA}
                renderItem={({item}) => 
                    <ListItem icon={"account-group-outline"} title={item.name} href={`${path}/${item.clubId}`}/>}
                contentContainerStyle={{paddingBottom: 100}}
                
            />
        </>
    );
}