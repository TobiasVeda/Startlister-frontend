import {Appbar, Button, Card, IconButton, Portal, SegmentedButtons, useTheme, Text} from "react-native-paper";
import React, {useEffect, useState} from "react";
import {Image, useColorScheme, View} from 'react-native';
import {Colors, Modes, useThemeProvider} from "@/contexts/ThemeProvider";
import ColorPicker from "@/components/ColorPicker";
import {Link, router, useRouter} from "expo-router";
import AppHeader from "@/components/AppHeader";
import {ListItem} from "@/components/ListItem";


export default function Index() {
	const { currentMode, currentColor, isCustomColor,
		setSystemMode, setDarkMode, setLightMode,
		setAutoColor, setPresetColor, setCustomColor,
		hasDynamicTheme
		} = useThemeProvider();
	const [viewPicker, setViewPicker] = useState<boolean>(false);
	const router = useRouter();
	const theme = useTheme();
	const [selectedMode, setSelectedMode] = useState<Modes>(currentMode);
	
	
	useEffect(() => {
		if (currentMode === Modes.system) {
			setSelectedMode(Modes.system);
		} else if (currentMode === Modes.light) {
			setSelectedMode(Modes.light);
		} else if (currentMode === Modes.dark) {
			setSelectedMode(Modes.dark);
		}
	}, []);

	useEffect(() => {
		if (selectedMode === Modes.system) {
			setSystemMode();
		} else if (selectedMode === Modes.light) {
			setLightMode();
		} else if (selectedMode === Modes.dark) {
			setDarkMode();
		}
	}, [selectedMode]);
	
	const setFromColorPicker = (color:string) => {
		setCustomColor(color);
		setViewPicker(false);
	}
	
	const closeColorPicker = () => {
		setViewPicker(false);
	};
	
	return (
		<>
			<AppHeader
				hideBackButton
				pageHeader={"Instillinger"}
				isLoading={false}
			/>

			{viewPicker && (
				<Portal>
					<ColorPicker initialColor={currentColor} onConfirm={setFromColorPicker} onDismiss={closeColorPicker} />
				</Portal>
			)}

			
			<View style={{margin: 1.5}}>
				<View style={{gap: 10, borderRadius: 8, backgroundColor: theme.colors.primary, marginBottom: -25}}>
					<Text style={{color: theme.colors.onPrimary, margin: 4, height: 40}}>
						Tema
					</Text>
				</View>
				<SegmentedButtons
					value={selectedMode}
					onValueChange={setSelectedMode}
					buttons={[
						{
							value: Modes.system,
							label: "System",
							style: {
								backgroundColor: selectedMode === Modes.system ? theme.colors.secondaryContainer : theme.colors.elevation.level1,
							},
						},
						{
							value: Modes.light,
							label: "Lys",
							style: {
								backgroundColor: selectedMode === Modes.light ? theme.colors.secondaryContainer : theme.colors.elevation.level1,
							},
						},
						{
							value: Modes.dark,
							label: "Mørk",
							style: {
								backgroundColor: selectedMode === Modes.dark ? theme.colors.secondaryContainer : theme.colors.elevation.level1,
							},
						}
					]}
				/>
			</View>
			
			<View style={{height: 10}}></View>

			<View style={{margin: 1.5}}>
				<View style={{gap: 10, borderRadius: 8, backgroundColor: theme.colors.primary, marginBottom: -20}}>
					<Text style={{color: theme.colors.onPrimary, margin: 4, height: 35}}>
						Farger
					</Text>
				</View>
				<Card>
					<View style={{
						flexDirection: "row",
						justifyContent: "space-evenly",
					}}>


						{hasDynamicTheme && (
							<IconButton
								icon={currentColor === Colors.auto || false ? "circle-box-outline" : "record-circle-outline"}
								iconColor={currentColor === Colors.auto ? theme.colors.primary : "#696969"}
								size={currentColor === Colors.auto ? 53 : 48.5}
								style={{
									backgroundColor: "transparent",
									margin: currentColor === Colors.auto ? -8.8 : -6.5,
								}}
								onPress={setAutoColor}
							/>
						)}
						<IconButton
							icon={() => null}
							mode={"contained"}
							style={{
								backgroundColor: Colors.blue,
								borderColor: theme.colors.primary,
								borderWidth: currentColor === Colors.blue ? 4 : 0,
								borderRadius: currentColor === Colors.blue ? 4 : 999,
							}}
							onPress={() => setPresetColor(Colors.blue)}
						/>
						<IconButton
							icon={() => null}
							mode={"contained"}
							style={{
								backgroundColor: Colors.green,
								borderColor: theme.colors.primary,
								borderWidth: currentColor === Colors.green ? 4 : 0,
								borderRadius: currentColor === Colors.green ? 4 : 999
							}}
							onPress={() => setPresetColor(Colors.green)}
						/>
						<IconButton
							icon={() => null}
							mode={"contained"}
							style={{
								backgroundColor: Colors.red,
								borderColor: theme.colors.primary,
								borderWidth: currentColor === Colors.red ? 4 : 0,
								borderRadius: currentColor === Colors.red ? 4 : 999
							}}
							onPress={() => setPresetColor(Colors.red)}
						/>
						<IconButton
							icon={() => null}
							mode={"contained"}
							style={{
								backgroundColor: Colors.purple,
								borderColor: theme.colors.primary,
								borderWidth: currentColor === Colors.purple ? 4 : 0,
								borderRadius: currentColor === Colors.purple ? 4 : 999
							}}
							onPress={() => setPresetColor(Colors.purple)}
						/>
						<IconButton
							icon={() => null}
							mode={"contained"}
							style={{
								backgroundColor: Colors.pink,
								borderColor: theme.colors.primary,
								borderWidth: currentColor === Colors.pink ? 4 : 0,
								borderRadius: currentColor === Colors.pink ? 4 : 999
							}}
							onPress={() => setPresetColor(Colors.pink)}
						/>
						<IconButton
							icon={() => null}
							mode={"contained"}
							style={{
								backgroundColor: Colors.white,
								borderColor: theme.colors.primary,
								borderWidth: currentColor === Colors.white ? 4 : 0,
								borderRadius: currentColor === Colors.white ? 4 : 999
							}}
							onPress={() => setPresetColor(Colors.white)}
						/>
						<IconButton
							icon={"palette"}
							mode={"contained"}
							style={{
								backgroundColor: "#FFFFFF",
								borderColor: theme.colors.primary,
								borderWidth: isCustomColor ? 4 : 0,
								borderRadius: isCustomColor ? 4 : 999
							}}
							onPress={() => setViewPicker(true)}
						/>


					</View>
				</Card>
			</View>

			<View style={{height: 10}}></View>

			<ListItem icon={"shield-check-outline"} title={"Personvernerklæring"} href={"/personvern"} />
			
			<View style={{height: 10}}></View>
			
			<View style={{
				display: "none",
				justifyContent: "space-evenly",
				// justifyContent: "flex-start",
				margin: 1.5,
				flexDirection: "row", 
				width: "100%", 
				height: 100
			}}>
				
				<Link href={"https://play.google.com/"}
					style={{width:"30%"}}
				>
					<Image
						source={require("@/assets/images/google_black.png")}
						style={{resizeMode: "contain", width: "100%", height: "100%"}}
					/>
				</Link>
				
				<Link href={"https://www.apple.com/app-store/"}
					style={{width:"30%"}}
				>
					<Image
						source={require("@/assets/images/apple_black.png")}
						style={{resizeMode: "contain", width: "100%", height: "100%"}}
					/>
				</Link>

				<Link href={"https://github.com/TobiasVeda/Startlister-frontend"}
					style={{width:"30%"}}
				>
					<Image
						source={require("@/assets/images/github_black.png")}
						style={{resizeMode: "contain", width: "100%", height: "100%"}}
					/>
				</Link>
				
			</View>


			
		</>
	);
}