import {createContext, useContext, useEffect, useMemo, useState} from "react";
import {useColorScheme} from "react-native";
import { isDynamicThemeSupported, useMaterial3Theme } from "@pchmn/expo-material3-theme";
import {MD3DarkTheme, MD3LightTheme, PaperProvider, useTheme,} from "react-native-paper";
import {useStorage} from "@/hooks/useStorage";
import {keyAutoMode, keyColor, keyDarkMode, keyLightMode} from "@/constants/storageKeys"

const ThemeContext = createContext<any>(null);
export const useThemeProvider = () => useContext(ThemeContext);

export enum Colors {
	auto = "auto",
	blue = "#00336a",
	green = "#00FF00",
	red = "#FF0000",
	purple = "#6750A4",
	pink = "#ff3399",
	white = "#FFFFFF",
	custom = "custom",
}

export const ThemeProvider = ({ children }:any) => {
	const { theme, updateTheme, resetTheme } = useMaterial3Theme({fallbackSourceColor: Colors.blue});
	const colorScheme = useColorScheme(); // system mode	
	
	// getters
	const [isAutoMode, setIsAutoMode] = useStorage<boolean>(keyAutoMode, false);
	const [isLightMode, setIsLightMode] = useStorage<boolean>(keyLightMode, true);
	const [isDarkMode, setIsDarkMode] = useStorage<boolean>(keyDarkMode, false);
	const [currentColor, setCurrentColor] = useStorage<Colors>(keyColor, Colors.blue);


	// setters
	const setAutoMode = () => {
		setIsAutoMode(true);
		setIsLightMode(false);
		setIsDarkMode(false);
	};
	const setLightMode = () => {
		setIsAutoMode(false);
		setIsLightMode(true);
		setIsDarkMode(false);
	};
	const setDarkMode = () => {
		setIsAutoMode(false);
		setIsLightMode(false);
		setIsDarkMode(true);
	};

	const setAutoColor = () => {
		if (isDynamicThemeSupported) {
			resetTheme();
			setCurrentColor(Colors.auto);
		}
	};
	const setPresetColor = (color:Colors) => {
		if (color !== Colors.auto && color !== Colors.custom) {
			updateTheme(color);
			setCurrentColor(color);
		}
	};
	const setCustomColor = (color:string) => {
		updateTheme(color);
		setCurrentColor(Colors.custom);
	};
	
	
	
	
	const paperTheme = useMemo(() => {
		const isDark = (colorScheme === "dark" && isAutoMode) || isDarkMode;
		return isDark ? { ...MD3DarkTheme, colors: theme.dark } : { ...MD3LightTheme, colors: theme.light };
	}, [theme, isAutoMode, isDarkMode, isLightMode]);
	
	const exported = {
		isAutoMode, isDarkMode, isLightMode, currentColor, 
		setAutoMode, setDarkMode, setLightMode,
		setAutoColor, setPresetColor, setCustomColor,
	};
	
	return (
		<ThemeContext.Provider
			value={exported}
		>
			<PaperProvider theme={paperTheme}> 
				{children}
			</PaperProvider>
		</ThemeContext.Provider>
	);
};