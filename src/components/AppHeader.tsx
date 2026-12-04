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
		
		drawerContent,
	} = props;
	const [showSearch, setShowSearch] = useState(false);
	const [active, setActive] = React.useState('');
	const [open, setOpen] = useState<boolean>(false);
	const theme = useTheme();
	const insets = useSafeAreaInsets();
	
	return (
			<>
	
			<Appbar.Header>
				{backAction ? <Appbar.BackAction onPress={() => backAction()}/> : <View style={{width: 24}}></View>}
	
				{(showSearch && searchPlaceholder && searchValue && onSearchChange) ? (
					<>
						<Searchbar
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
						{searchPlaceholder && searchValue && onSearchChange && <Appbar.Action icon="magnify" onPress={() => setShowSearch(true)}/>}
						{drawerContent && <Appbar.Action icon="dots-vertical" style={{marginLeft: -5}} onPress={() => setOpen(true)}/>}
					</>
				)}
			</Appbar.Header>
			<LoadingBar visible={isLoading} showError={isLoadingError} errorText={loadingErrorMessage} onDismiss={onLoadingErrorDismiss} />

				<Portal>
					{open && (
						<>
							<Animated.View
								entering={FadeIn.duration(200)}
								exiting={FadeOut.duration(150)}
								style={[styles.backdrop, { backgroundColor: theme.colors.backdrop }]}
							>
								<Pressable style={styles.fill} onPress={() => setOpen(false)} />
							</Animated.View>

							<Animated.View
								entering={SlideInRight.duration(220)}
								exiting={SlideOutRight.duration(180)}
								style={styles.panel}
							>
								<Surface
									elevation={3}
									style={[
										styles.surface,
										{ paddingTop: insets.top + 16, paddingBottom: insets.bottom + 16 },
									]}
								>
									{drawerContent && (

										<Drawer.Section title={pageHeader}>
											{drawerContent}
										</Drawer.Section>
										
									)}
									
								</Surface>
							</Animated.View>
						</>
					)}
				</Portal>
				
		</>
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