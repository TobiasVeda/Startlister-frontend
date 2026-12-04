import React from "react";
import { BottomNavigation, Icon } from "react-native-paper";
import { usePathname, useRouter, type Href } from "expo-router";

const tabs = [
	{ key: "stevne", title: "Stevneoversikt", href: "/", focusedIcon: "home", unfocusedIcon: "home-outline" },
	{ key: "instillinger", title: "Instillinger", href: "/instillinger", focusedIcon: "cog", unfocusedIcon: "cog-outline" },
];

export default function BottomBar() {
	const router = useRouter();
	const pathname = usePathname();

	
	const navBack = (href:string) => {
		if (href === "/" && router.canGoBack()) {
			router.back();
		} else {
			router.push(href as Href)
		}
	}
	
	
	const found = tabs.findIndex((t) => pathname === t.href || pathname.startsWith(`${t.href}/`));
	const index = found === -1 ? 0 : found;

	return (
		<BottomNavigation.Bar
			navigationState={{ index, routes: tabs }}
			onTabPress={({ route }) => navBack(route.href)}
			renderIcon={({ route, focused, color }) => (
				<Icon
					source={focused ? route.focusedIcon : route.unfocusedIcon}
					size={24}
					color={color}
				/>
			)}
			getLabelText={({ route }) => route.title}
			style={{marginBottom: -7}}
		/>
	);
}