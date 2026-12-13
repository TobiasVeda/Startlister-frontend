import {createContext, useContext, useEffect, useMemo, useState} from "react";
import {useColorScheme} from "react-native";
import { isDynamicThemeSupported, useMaterial3Theme } from "@pchmn/expo-material3-theme";
import {adaptNavigationTheme, MD3DarkTheme, MD3LightTheme, PaperProvider, useTheme,} from "react-native-paper";
import {useStorage} from "@/hooks/useStorage";
import {keyAutoMode, keyColor, keyDarkMode, keyLightMode, keyMode} from "@/constants/storageKeys"
import { ThemeProvider as NavThemeProvider, DarkTheme, DefaultTheme } from "expo-router";

const ThemeContext = createContext<any>(null);
export const useThemeProvider = () => useContext(ThemeContext);

export enum Modes {
	system = "system",
	light = "light",
	dark = "dark"
}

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
	const [currentMode, setCurrentMode] = useStorage<Modes>(keyMode, Modes.light);
	const [currentColor, setCurrentColor] = useStorage<Colors>(keyColor, Colors.blue);
	
	useEffect(() => {
		updateTheme(currentColor);
	}, []);
	
	// setters
	const setSystemMode = () => {
		setCurrentMode(Modes.system)
	};
	const setLightMode = () => {
		setCurrentMode(Modes.light)
	};
	const setDarkMode = () => {
		setCurrentMode(Modes.dark)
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
		const isDark = (colorScheme === "dark" && currentMode === Modes.system) || currentMode === Modes.dark;
		return isDark ? { ...MD3DarkTheme, colors: theme.dark } : { ...MD3LightTheme, colors: theme.light };
	}, [theme, currentMode]);
	
	
	
	const exported = {
		currentMode, currentColor, 
		setSystemMode, setDarkMode, setLightMode,
		setAutoColor, setPresetColor, setCustomColor,
	};

	type NavTheme = React.ComponentProps<typeof NavThemeProvider>["value"];
	const navTheme = useMemo<NavTheme>(() => {
		const base = paperTheme.dark ? DarkTheme : DefaultTheme;

		return {
			...base, // keeps `dark` and `fonts` in the shape your React Navigation version expects
			dark: paperTheme.dark,
			colors: {
				...base.colors,
				primary: paperTheme.colors.primary,
				background: paperTheme.colors.background,
				card: paperTheme.colors.elevation.level2,
				text: paperTheme.colors.onSurface,
				border: paperTheme.colors.outline,
				notification: paperTheme.colors.error,
			},
		};
	}, [paperTheme]);
	
	return (
		<ThemeContext.Provider value={exported}>
			<NavThemeProvider value={navTheme}>
				<PaperProvider theme={paperTheme}>
					{children}
				</PaperProvider>
			</NavThemeProvider>
		</ThemeContext.Provider>
	);
};