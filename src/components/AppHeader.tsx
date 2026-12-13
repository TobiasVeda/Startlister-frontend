import LoadingBar from "@/components/LoadingBar";
import React, {useState} from "react";
import {View} from "react-native";
import { Stack } from 'expo-router';

export interface Props {
	backAction?:()=>void;
	
	pageHeader:string;
	
	searchPlaceholder?:string;
	searchValue?:string;
	onSearchChange?:(searchValue:string) => void;

	isLoading?:boolean;
	isLoadingError?:boolean;
	loadingErrorMessage?:string;
	onLoadingErrorDismiss?:()=>void;
	
	drawerContent?:React.JSX.Element;
}

export default function AppHeader(props:Props) {
	const {
		backAction,
		
		pageHeader,
		
		searchPlaceholder,
		searchValue,
		onSearchChange,
		
		isLoading = false,
		isLoadingError = false,
		loadingErrorMessage = "Loading Error",
		onLoadingErrorDismiss = ()=>null,
	} = props;
	
	const enableSearch = searchPlaceholder !== undefined && searchValue !== undefined && onSearchChange !== undefined;
	
	return (
		<View>
			<Stack.Screen>
				<Stack.Title >{pageHeader}</Stack.Title>
				<Stack.Screen.BackButton displayMode="minimal" hidden={backAction === undefined}>Back</Stack.Screen.BackButton>
				{enableSearch &&
					<Stack.SearchBar
						placeholder={searchPlaceholder}
						onChangeText={(event) => onSearchChange(event.nativeEvent.text)}
					/>
				}
			</Stack.Screen>
			
			<View style={{top: 0, left: 0, right: 0, zIndex: 9999, elevation: 9999, position: "absolute"}} >
				<LoadingBar visible={isLoading} showError={isLoadingError} errorText={loadingErrorMessage} onDismiss={onLoadingErrorDismiss} />
			</View>
				
		</View>
	);
}
