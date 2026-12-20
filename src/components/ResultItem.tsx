import React, { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Card, Icon, Text, useTheme } from "react-native-paper";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
	interpolate,
	useAnimatedStyle,
	useDerivedValue,
	useSharedValue,
	withTiming,
} from "react-native-reanimated";
import { RADIUS } from "@/components/StartListItem";

type Medal = { colors: readonly [string, string]; text: string };

const GOLD: Medal = { colors: ["#FFE98A", "#D9A520"], text: "#3D2B00" };
const SILVER: Medal = { colors: ["#F2F2F2", "#A9AEB3"], text: "#2B2F33" };
const BRONZE: Medal = { colors: ["#E9AE77", "#A2622C"], text: "#FFFFFF" };
const GRAY: Medal = { colors: ["#B9BCBF", "#80858A"], text: "#FFFFFF" };

function getMedal(n: number): Medal {
	if (n === 1) return GOLD;
	if (n === 2) return SILVER;
	if (n === 3) return BRONZE;
	return GRAY;
}

export interface ResultItemProps {
	heat: number;
	lane: number;
	registeredTime: string;
	resultTime?: string;
	diff?: string;
	points?: number;
	class?: string;
	place?: number;
	prize?: boolean;
	defaultExpanded?: boolean;
	children?: React.ReactNode;
}

export function ResultItem({
							   heat,
							   lane,
							   registeredTime,
							   resultTime,
							   diff,
							   points,
							   class: swimClass, // "class" is a reserved word, so it's renamed when destructuring
							   place,
							   prize,
							   defaultExpanded = false,
							   children,
						   }: ResultItemProps) {
	const theme = useTheme();
	const [expanded, setExpanded] = useState<boolean>(defaultExpanded);
	const expandable = React.Children.count(children) > 0;

	const placeNumber = typeof place === "number" && place > 0 ? place : undefined;
	const medal: Medal | undefined = prize
		? (placeNumber !== undefined ? getMedal(placeNumber) : GRAY)
		: undefined;
	const badgeTextColor = medal ? medal.text : theme.colors.onPrimary;
	const placeText = placeNumber !== undefined ? String(placeNumber) : "–";

	const resultText = resultTime && resultTime.trim() !== "" ? resultTime : "–";
	const diffText = (diff ?? "").trim();
	const hasPoints = typeof points === "number";

	const diffColor = diffText.startsWith("+")
		? theme.colors.error
		: diffText.startsWith("-")
			? (theme.dark ? "#81C784" : "#2E7D32")
			: theme.colors.onSurfaceVariant;

	const accessibilityLabel = [
		`Heat ${heat}`,
		`bane ${lane}`,
		placeNumber !== undefined ? `plass ${placeNumber}` : null,
		resultText !== "–" ? resultText : null,
		diffText || null,
		prize ? "premie" : null,
	]
		.filter(Boolean)
		.join(", ");

	// 0 = collapsed, 1 = expanded
	const progress = useDerivedValue(
		() => withTiming(expanded && expandable ? 1 : 0, { duration: 220 }),
		[expanded, expandable]
	);
	const contentHeight = useSharedValue(0);

	const chevronStyle = useAnimatedStyle(() => ({
		transform: [{ rotate: `${progress.value * 90}deg` }],
	}));

	const clipStyle = useAnimatedStyle(() => {
		const extra = Math.max(contentHeight.value - RADIUS, 0);
		return {
			// top edge is fixed behind the card; only the bottom edge moves down
			height: RADIUS + extra * progress.value,
			// hides the strip behind the card's rounded corners while collapsed
			opacity: interpolate(progress.value, [0, 0.05], [0, 1], "clamp"),
		};
	});

	const placeLabel = (
		<Text variant="titleSmall" style={{ color: badgeTextColor, fontWeight: "bold" }}>
			{placeText}
		</Text>
	);

	return (
		<View style={styles.wrapper}>
			<Card
				mode="elevated"
				style={styles.card}
				onPress={expandable ? () => setExpanded((e) => !e) : undefined}
				accessibilityRole={expandable ? "button" : undefined}
				accessibilityState={expandable ? { expanded } : undefined}
				accessibilityLabel={accessibilityLabel}
			>
				<View style={styles.row}>
					{medal ? (
						<LinearGradient
							colors={medal.colors}
							start={{ x: 0, y: 0 }}
							end={{ x: 1, y: 1 }}
							style={styles.badge}
						>
							{placeLabel}
						</LinearGradient>
					) : (
						<View style={[styles.badge, { backgroundColor: theme.colors.primary }]}>
							{placeLabel}
						</View>
					)}

					<View style={styles.content}>
						<Text variant="titleMedium" numberOfLines={1}>
							{`Heat ${heat} · Bane ${lane}`}
						</Text>
						{swimClass || hasPoints ? (
							<View style={styles.subRow}>
								{swimClass ? <Text variant="bodySmall">{swimClass}</Text> : null}
								{hasPoints ? (
									<Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
										{`${points} p`}
									</Text>
								) : null}
							</View>
						) : null}
					</View>

					<View style={styles.times}>
						<Text variant="titleMedium" style={styles.time}>
							{registeredTime}
						</Text>
						<View style={styles.subRow}>
							{diffText ? (
								<Text variant="bodySmall" style={[styles.time, { color: diffColor, fontWeight: "bold" }]}>
									{diffText}
								</Text>
							) : null}
							<Text variant="bodySmall" style={[styles.time, { color: theme.colors.onSurfaceVariant }]}>
								{resultText}
							</Text>
						</View>
					</View>

					{expandable ? (
						<Animated.View style={chevronStyle}>
							<Icon source="chevron-right" size={22} color={theme.colors.onSurfaceVariant} />
						</Animated.View>
					) : null}
				</View>
			</Card>

			{expandable ? (
				<Animated.View
					style={[styles.clip, { backgroundColor: theme.colors.primary }, clipStyle]}
					pointerEvents={expanded ? "auto" : "none"}
					accessibilityElementsHidden={!expanded}
					importantForAccessibility={expanded ? "auto" : "no-hide-descendants"}
				>
					{/* absolute, so it keeps its natural height while the clip is shorter */}
					<View
						style={styles.dropdown}
						onLayout={(e) => {
							contentHeight.value = e.nativeEvent.layout.height;
						}}
					>
						{children}
					</View>
				</Animated.View>
			) : null}
		</View>
	);
}

const styles = StyleSheet.create({
	wrapper: {
		marginHorizontal: 2,
		marginVertical: 2,
	},
	card: {
		borderRadius: RADIUS,
		zIndex: 1, // keeps the card above the dropdown that slides out from behind it
	},
	row: {
		flexDirection: "row",
		alignItems: "center",
		gap: 10,
		paddingVertical: 8,
		paddingHorizontal: 10,
	},
	badge: {
		width: 36,
		height: 36,
		borderRadius: 18,
		alignItems: "center",
		justifyContent: "center",
	},
	content: {
		flex: 1,
		gap: 2,
	},
	subRow: {
		flexDirection: "row",
		alignItems: "center",
		gap: 8,
	},
	times: {
		alignItems: "flex-end",
		flexShrink: 0,
		gap: 2,
	},
	time: {
		fontVariant: ["tabular-nums"],
	},
	clip: {
		marginTop: -RADIUS, // constant: the top edge stays tucked behind the card
		overflow: "hidden",
		borderBottomLeftRadius: RADIUS,
		borderBottomRightRadius: RADIUS,
	},
	dropdown: {
		position: "absolute",
		top: 0,
		left: 0,
		right: 0,
		paddingTop: RADIUS + 8,
		paddingBottom: 10,
		paddingHorizontal: 14,
		gap: 4,
	},
});