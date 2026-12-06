import {Appbar, Button, IconButton, Portal, useTheme} from "react-native-paper";
import React, {useState} from "react";
import { useColorScheme, View, Text } from 'react-native';
import {Colors, useThemeProvider} from "@/contexts/ThemeProvider";
import ColorPicker from "@/components/ColorPicker";
import {router, useRouter} from "expo-router";
import AppHeader from "@/components/AppHeader";
import {isDynamicThemeSupported} from "@pchmn/expo-material3-theme";

export default function Index() {
	const { isAutoMode, isDarkMode, isLightMode, currentColor,
		setAutoMode, setDarkMode, setLightMode,
		setAutoColor, setPresetColor, setCustomColor
		} = useThemeProvider();
	const [viewPicker, setViewPicker] = useState<boolean>(false);
	const router = useRouter();
	const theme = useTheme();
	
	const setFromColorPicker = (color:string) => {
		"worklet";
		setCustomColor(color);
		setViewPicker(false);
	}
	
	const closeColorPicker = () => {
		setViewPicker(false);
	};
	
	return (
		<>
			<AppHeader
				backAction={() => router.back()}
				pageHeader={"Instillinger"}
				isLoading={false}
			/>

			{viewPicker && (
				<Portal>
					<ColorPicker initialColor={currentColor} onConfirm={setFromColorPicker} onDismiss={closeColorPicker} />
				</Portal>
			)}
			
			<View>
				<Text>Mørkt/lyst tema </Text>
				<Button 
					mode={isAutoMode ? "contained" : "elevated"} 
					onPress={setAutoMode}
				>
					Bryk systeminstillinger
				</Button>
				<Button
					mode={isLightMode ? "contained" : "elevated"}
					onPress={setLightMode}
				>
					Bruk lys modus
				</Button>
				<Button
					mode={isDarkMode ? "contained" : "elevated"}
					onPress={setDarkMode}
				>
					Bruk mørk modus
				</Button>
			</View>

			<Text>Farger</Text>
			<View style={{flexDirection: "row"}}>


				{isDynamicThemeSupported && (
					<IconButton
						icon={"circle-half-full"}
						iconColor={currentColor === Colors.auto ? theme.colors.primary : "#696969"}
						size={49}
						style={{
							backgroundColor: "transparent", 
							margin: -6, 
							transform: [{rotate: "-135deg"}],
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
						borderWidth: currentColor === Colors.blue ? 5 : 0,
						borderRadius: currentColor === Colors.blue ? 10 : 999,
					}}
                    onPress={() => setPresetColor(Colors.blue)}
                />
                <IconButton
                    icon={() => null}
                    mode={"contained"}
                    style={{
						backgroundColor: Colors.green,
						borderColor: theme.colors.primary,
						borderWidth: currentColor === Colors.green ? 5 : 0,
						borderRadius: currentColor === Colors.green ? 10 : 999
					}}
                    onPress={() => setPresetColor(Colors.green)}
                />
                <IconButton
					icon={() => null}
                    mode={"contained"}
                    style={{
						backgroundColor: Colors.red,
						borderColor: theme.colors.primary,
						borderWidth: currentColor === Colors.red ? 5 : 0,
						borderRadius: currentColor === Colors.red ? 10 : 999
					}}
                    onPress={() => setPresetColor(Colors.red)}
                />
                <IconButton
                    icon={() => null}
                    mode={"contained"}
                    style={{
						backgroundColor: Colors.purple,
						borderColor: theme.colors.primary,
						borderWidth: currentColor === Colors.purple ? 5 : 0,
						borderRadius: currentColor === Colors.purple ? 10 : 999
					}}
                    onPress={() => setPresetColor(Colors.purple)}
                />
                <IconButton
					icon={() => null}
                    mode={"contained"}
                    style={{
						backgroundColor: Colors.pink,
						borderColor: theme.colors.primary,
						borderWidth: currentColor === Colors.pink ? 5 : 0,
						borderRadius: currentColor === Colors.pink ? 10 : 999
					}}
                    onPress={() => setPresetColor(Colors.pink)}
                />
                <IconButton
                    icon={() => null}
                    mode={"contained"}
                    style={{
						backgroundColor: Colors.white,
						borderColor: theme.colors.primary,
						borderWidth: currentColor === Colors.white ? 5 : 0,
						borderRadius: currentColor === Colors.white ? 10 : 999
					}}
                    onPress={() => setPresetColor(Colors.white)}
                />
                <IconButton
					icon={"palette"}
                    mode={"contained"}
                    style={{
						backgroundColor: "#FFFFFF",
						borderColor: theme.colors.primary,
						borderWidth: currentColor === Colors.custom ? 5 : 0,
						borderRadius: currentColor === Colors.custom ? 10 : 999
					}}
                    onPress={() => setViewPicker(true)}
                />
				

			</View>
			
		</>
	);
}