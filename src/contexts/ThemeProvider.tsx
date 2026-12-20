import {createContext, useContext, useEffect, useMemo, useState} from "react";
import {useColorScheme} from "react-native";
import { isDynamicThemeSupported, useMaterial3Theme } from "@pchmn/expo-material3-theme";
import {adaptNavigationTheme, MD3DarkTheme, MD3LightTheme, PaperProvider, useTheme,} from "react-native-paper";
import {useStorage} from "@/hooks/useStorage";
import {keyColor, keyMode} from "@/constants/storageKeys"
import { ThemeProvider as NavThemeProvider, DarkTheme, DefaultTheme } from "expo-router";

export interface Context {
	currentMode:Modes;
	currentColor:Colors|string;
	isCustomColor:boolean;
	setSystemMode:()=>void;
	setLightMode:()=>void;
	setDarkMode:()=>void;
	setAutoColor:()=>void;
	setPresetColor:(color:Colors)=>void;
	setCustomColor:(color:string)=>void;
	hasDynamicTheme:boolean;
}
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
	// custom = "custom",
}

const ThemeContext = createContext<Context>({
	currentMode: Modes.light,
	currentColor: Colors.blue,
	isCustomColor: false,
	setSystemMode:()=>null,
	setLightMode:()=>null,
	setDarkMode:()=>null,
	setAutoColor:()=>null,
	setPresetColor:(color:Colors)=>null,
	setCustomColor:(color:string)=>null,
	hasDynamicTheme: false
});
export const useThemeProvider = () => useContext(ThemeContext);




export const ThemeProvider = ({ children }:any) => {
	const { theme, updateTheme, resetTheme } = useMaterial3Theme({fallbackSourceColor: Colors.blue});
	const colorScheme = useColorScheme(); // system mode	
	
	// getters
	const [currentMode, setCurrentMode] = useStorage<Modes>(keyMode, Modes.light);
	const [currentColor, setCurrentColor] = useStorage<Colors|string>(keyColor, Colors.blue);
	const [isCustomColor, setIsCustomColor] = useState<boolean>(false);
	const hasDynamicTheme = isDynamicThemeSupported;
	
	useEffect(() => {
		if (currentColor !== Colors.auto) {
			updateTheme(currentColor);
		}
	}, []);
	
	// Only loop on first mount, manage state manually after 
	// Breaks if custom color is set to same as a preset (easy for white)
	// Still breaks on remount, but won't cause inconsistencies (would be fixed by useStroage)
	useEffect(() => {
		for (const c in Colors) {
			if (currentColor === c) {
				setIsCustomColor(true);
				return;
			}
		}
		setIsCustomColor(false);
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
		if (hasDynamicTheme) {
			resetTheme();
			setCurrentColor(Colors.auto);
			setIsCustomColor(false);
		}
	};
	const setPresetColor = (color:Colors) => {
		if (color !== Colors.auto) {
			updateTheme(color);
			setCurrentColor(color);
			setIsCustomColor(false);
		}
	};
	const setCustomColor = (color:string) => {
		updateTheme(color);
		setCurrentColor(color);
		setIsCustomColor(true);
	};
	
	
	const paperTheme = useMemo(() => {
		const isDark = (colorScheme === "dark" && currentMode === Modes.system) || currentMode === Modes.dark;
		return isDark ? { ...MD3DarkTheme, colors: theme.dark } : { ...MD3LightTheme, colors: theme.light };
	}, [theme, currentMode, colorScheme]);
	
	
	const exported:Context = {
		currentMode, currentColor, isCustomColor,
		setSystemMode, setDarkMode, setLightMode,
		setAutoColor, setPresetColor, setCustomColor,
		hasDynamicTheme
	};

	
	
	type NavTheme = React.ComponentProps<typeof NavThemeProvider>["value"];
	const navTheme = useMemo<NavTheme>(() => {
		const base = paperTheme.dark ? DarkTheme : DefaultTheme;

		return {
			...base,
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