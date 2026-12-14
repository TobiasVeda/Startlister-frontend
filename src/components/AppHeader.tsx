import LoadingBar from "@/components/LoadingBar";
import React from "react";
import {Platform, View} from "react-native";
import { Stack } from 'expo-router';
import Star from '@expo/material-symbols/star.xml';
import {IconButton} from "react-native-paper";
import UnfoldMore from "@expo/material-symbols/unfold_more.xml";
import UnfoldLess from "@expo/material-symbols/unfold_less.xml";

export interface Props {
	hideBackButton?:boolean
	pageHeader:string;
	searchPlaceholder?:string;
	onSearchChange?:(searchValue:string) => void;
	isLoading?:boolean;
	isLoadingError?:boolean;
	loadingErrorMessage?:string;
	onLoadingErrorDismiss?:()=>void;
	headerButtons?:HeaderButton[];
}

export interface HeaderButton {
	icon:string;
	onClick:()=>void;
}

export default function AppHeader(props:Props) {
	const {
		hideBackButton = false,
		pageHeader,
		searchPlaceholder,
		onSearchChange,
		isLoading = false,
		isLoadingError = false,
		loadingErrorMessage = "Feil ved nedlasting av data",
		onLoadingErrorDismiss = ()=>null,
		headerButtons = []
	} = props;
	const enableSearch = searchPlaceholder !== undefined && onSearchChange !== undefined;
	
	
	const webToNativeIcons = (name:string) => {
		if (Platform.OS === "ios") {
			// https://github.com/andrewtavis/sf-symbols-online
			switch (name) {
				case "unfold-more-horizontal":
					return "rectangle.expand.vertical";
				case "unfold-less-horizontal":
					return "rectangle.compress.vertical";
				default:
					return "star";
			}
		} else if (Platform.OS === "android") {
			// https://fonts.google.com/icons
			switch (name) {
				case "unfold-more-horizontal":
					return UnfoldMore;
				case "unfold-less-horizontal":
					return UnfoldLess;
				default:
					return Star;
			}
		}
		return "";
	};
	
	const webHeaderButtons = () => {
		return (
			<View style={{marginRight: 10, flexDirection: "row"}}>
				{headerButtons.map((x, i) => (
					<IconButton
						icon={x.icon}
						onPress={x.onClick}
					/>
				))}
			</View>
		);
	};
	const nativeHeaderButtons = () => {
		return (
			<>
				{headerButtons.map((x, i) => (
					<Stack.Toolbar.Button
						// @ts-ignore
						icon={webToNativeIcons(x.icon)}
						onPress={x.onClick}
					/>
				))}
			</>
		);
	};
	
	
	return (
		<View>
			<Stack.Screen
				options={
					Platform.OS === "web" ? {
						headerRight: webHeaderButtons,
					} : {
						headerRight: () => null
					}
				}
			>
				<Stack.Title >{pageHeader}</Stack.Title>
				<Stack.Screen.BackButton displayMode="minimal" hidden={hideBackButton}>Gå tilbake</Stack.Screen.BackButton>
				{enableSearch &&
					<Stack.SearchBar
						placeholder={searchPlaceholder}
						onChangeText={(event) => onSearchChange(event.nativeEvent.text)}
					/>
				}
			</Stack.Screen>

			{Platform.OS !== "web" && (
				<Stack.Toolbar placement="right">
					{nativeHeaderButtons()}
				</Stack.Toolbar>
			)}
			
			
			<View style={{top: 0, left: 0, right: 0, zIndex: 9999, elevation: 9999, position: "absolute"}} >
				<LoadingBar visible={isLoading} showError={isLoadingError} errorText={loadingErrorMessage} onDismiss={onLoadingErrorDismiss} />
			</View>
				
		</View>
	);
}
