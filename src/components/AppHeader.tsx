import {Appbar, Searchbar, Drawer, Portal} from "react-native-paper";
import LoadingBar from "@/components/LoadingBar";
import React, {useState} from "react";
import {View} from "react-native";
import { Pressable, StyleSheet } from "react-native";
import {Surface, Text, useTheme } from "react-native-paper";
import Animated, { FadeIn, FadeOut, SlideInRight, SlideOutRight } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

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
	const [showSearch, setShowSearch] = useState(false);
	const [open, setOpen] = useState<boolean>(false);
	
	const enableSearch = searchPlaceholder !== undefined && searchValue !== undefined && onSearchChange !== undefined;
	
	return (
			<View>
	
			<Appbar.Header mode={"small"} elevated>
				{backAction ? <Appbar.BackAction onPress={() => backAction()}/> : <View style={{width: 24}}></View>}
	
				{(showSearch && enableSearch) ? (
					<>
						<Searchbar
							autoFocus
							placeholder={searchPlaceholder}
							value={searchValue}
							onChangeText={onSearchChange}
							mode="view"
							style={{ height: 56, backgroundColor: "transparent", flex: 1 }}
							inputStyle={{ minHeight: 0 }}
							right={()=>null}
						/>
						<Appbar.Action icon="close" animated={false} style={{marginLeft: -40, marginRight: 10, zIndex: 99}} onPress={() => {
							onSearchChange("");
							setShowSearch(false);
						}} />
					</>
	
				) : (
					<>
						<Appbar.Content title={pageHeader} />
						{enableSearch && <Appbar.Action icon="magnify" onPress={() => setShowSearch(true)}/>}
						{false && <Appbar.Action icon="dots-vertical" style={{marginLeft: -5}} onPress={() => setOpen(true)}/>}
					</>
				)}
			</Appbar.Header>
			<View style={{marginTop: -3, zIndex: 999}}>
				<LoadingBar visible={isLoading} showError={isLoadingError} errorText={loadingErrorMessage} onDismiss={onLoadingErrorDismiss} />
			</View>
				
		</View>
	);
}

const styles = StyleSheet.create({
	fill: {
		flex: 1,
	},
	backdrop: {
		position: "absolute",
		top: 0,
		left: 0,
		right: 0,
		bottom: 0,
	},
	panel: {
		position: "absolute",
		top: 0,
		bottom: 0,
		right: 0,
		width: 300,
		maxWidth: "85%",
	},
	surface: {
		flex: 1,
		paddingHorizontal: 16,
		gap: 12,
		borderTopLeftRadius: 0, // was 16
		borderBottomLeftRadius: 0, // was 16
	},
});