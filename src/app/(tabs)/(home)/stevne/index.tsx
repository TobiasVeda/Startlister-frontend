import {Text, View, StyleSheet, ScrollView, FlatList, Platform} from "react-native";
import React, {useEffect, useState, useMemo} from "react";
import {useAsync} from "@/hooks/useAsync";
import {apiMeetList} from "@/constants/backendEndpoints";
import {MeetListItem} from "@/components/MeetListItem";
import {Searchbar, useTheme} from 'react-native-paper';
import {Dropdown, Option} from "react-native-paper-dropdown";
import {AlertPopup} from "@/components/alert";
import AppHeader from "@/components/AppHeader";
import getWeek from "@/utils/weekNumber";

export interface Data {
    meets: Meet[];
    validYears:number[];
}
export interface Meet {
    meetId:number;
    meetName:string;
    dateFrom:string;
    dateTo?:string;
    location:string;
}

export default function Index() {
    const currYear:string = new Date().getFullYear().toString();
    const [search, setSearch] = useState("");
    const [selectedYear, setSelectedYear] = useState<string>(currYear);
    const [meet, setMeet] = useState<Data>({meets:[], validYears:[]});
    const [isLoading, setIsLoading] = useState(true);
    const theme = useTheme();
          
    
    const isThisWeek = (date:string) => {
        const split = date.split(".");
        const d = new Date(`${split[2]}-${split[1]}-${split[0]}`);
        return getWeek() === getWeek(d);
    };
    
    const DATA:Meet[] = useMemo(() => {
        return meet.meets.filter((m:Meet)=>(JSON.stringify(m).toLowerCase().includes(search.toLowerCase())));
    }, [meet.meets, search]);
    
    useAsync(async () => {
        setIsLoading(true);
        const response = await fetch(`${apiMeetList}/${selectedYear}`);
        if (!response.ok) {
            return;
        }
        const data:Data = await response.json();
        setMeet(data);
        setIsLoading(false);
    }, [selectedYear]);
    

    const OPTIONS:Option[] = useMemo(() => {
        return meet.validYears.map((year) => ({
            label: String(year),
            value: String(year),
        }));
    }, [meet.validYears]);
    
    return (
        <>
            <AlertPopup storageKey={"startlister::alert"} title={"Viktig"} message={"Denne appen er under tidlig utvikling og kan se uferdig ut enkelte plasser. Informasjon vist i appen er stort sett riktig, men det er ingen garanti at den er 100% korrekt."}/>

            <AppHeader
                hideBackButton
                pageHeader={"Stevneoversikt"}
                isLoading={isLoading}
            />
            
                <View style={[styles.filters, {backgroundColor: theme.colors.surfaceVariant, marginTop: -3}]}>
                    <View style={styles.search}>
                        <Searchbar
                            placeholder="Søk i stevner"
                            value={search}
                            onChangeText={setSearch}
                            mode="view"
                            style={{ height: 56, backgroundColor: theme.colors.surfaceVariant}}
                            inputStyle={{ minHeight: 0 }}
                        />
                    </View>

                    <View style={styles.year}>
                        <Dropdown
                            label="År"
                            placeholder="Velg år"
                            options={OPTIONS}
                            value={selectedYear}
                            onSelect={(val) => {
                                if (val) {
                                    setSelectedYear(val);
                                }
                            }}
                        />
                    </View>

                    <View style={styles.bottomBorder} pointerEvents="none" />
                </View>

                <FlatList
                    data={DATA}
                    keyExtractor={(item, index) => index.toString()}
                    renderItem={({item}) => (
                        <MeetListItem data={item} highlightTime={isThisWeek(item.dateFrom)} />
                    )}
                    contentContainerStyle={{paddingBottom: 100}}
                />
                
        </>
    );
}

const styles = StyleSheet.create({
    filters: {
        flexDirection: "row",
        alignItems: "center",
    },
    bottomBorder: {
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        height: StyleSheet.hairlineWidth + 0.5,
        backgroundColor: "black",
    },
    search: {
        flex: 7,

    },
    year: {
        flex: 3,

    },
});
