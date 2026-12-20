import React, { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { Card, Icon, Text, useTheme } from "react-native-paper";
import Animated, {
	interpolate,
	useAnimatedStyle,
	useDerivedValue,
	useSharedValue,
	withTiming,
} from "react-native-reanimated";
import { InfoTooltip } from "@/components/InfoTooltip";
import { RADIUS } from "@/components/StartListItem";

export type LtLaneProps = {
	lane: number;
	name: string;
	club: string;
	class: string;
	time: string;
	HC?: string;
	text?: string; // shown in the info tooltip
	diff?: string; // shown below the time, e.g. "+1.24"
	progress?: number; // 0-100, fills the card from the left
	squareTop?: boolean;
	squareBottom?: boolean;
	defaultExpanded?: boolean;
	/** When this changes, the lane is set to this value. The row press still toggles it. */
	expanded?: boolean;
	children?: React.ReactNode;
};

const FILL_DURATION = 400; // ms; how fast the progress fill tweens between updates
const EXPAND_DURATION = 220; // ms; how fast the dropdown expands/collapses

export function LtLane({
	lane,
	name,
	club,
	class: swimClass, // "class" is a reserved word, so it's renamed when destructuring
	time,
	HC,
	text,
	diff,
	progress = 0,
	squareTop = false,
	squareBottom = false,
	defaultExpanded = false,
	expanded: expandedProp,
	children,
}: LtLaneProps) {
	const theme = useTheme();
	const [expanded, setExpanded] = useState<boolean>(expandedProp ?? defaultExpanded);

	// Controlled expansion, same behavior as Collapsible
	useEffect(() => {
		if (expandedProp !== undefined) {
			setExpanded(expandedProp);
		}
	}, [expandedProp]);

	const expandable = React.Children.count(children) > 0;

	// Keeps the progress fill clipped to the card's corners, also when they are squared off
	const radii = {
		borderTopLeftRadius: squareTop ? 0 : RADIUS,
		borderTopRightRadius: squareTop ? 0 : RADIUS,
		borderBottomLeftRadius: squareBottom ? 0 : RADIUS,
		borderBottomRightRadius: squareBottom ? 0 : RADIUS,
	};

	const diffText = (diff ?? "").trim();
	// Same diff colors as ResultItem: "+" is slower, "-" is faster
	const diffColor = diffText.startsWith("+")
		? theme.colors.error
		: diffText.startsWith("-")
			? (theme.dark ? "#81C784" : "#2E7D32")
			: theme.colors.onSurfaceVariant;

	// Progress fill, clamped to 0-100 and animated between updates
	const pct = Math.min(100, Math.max(0, Number.isFinite(progress) ? progress : 0));
	const pctShown = Math.round(pct); // for the accessibility label
	const fill = useSharedValue(pct);
	useEffect(() => {
		fill.value = withTiming(pct, { duration: FILL_DURATION });
	}, [pct]);
	const fillStyle = useAnimatedStyle(() => ({
		width: `${fill.value}%`,
	}));

	// Expand / collapse: 0 = collapsed, 1 = expanded
	const open = useDerivedValue(
		() => withTiming(expanded && expandable ? 1 : 0, { duration: EXPAND_DURATION }),
		[expanded, expandable]
	);
	const contentHeight = useSharedValue(0);

	const chevronStyle = useAnimatedStyle(() => ({
		transform: [{ rotate: `${open.value * 90}deg` }],
	}));

	const clipStyle = useAnimatedStyle(() => {
		const extra = Math.max(contentHeight.value - RADIUS, 0);
		return {
			// top edge is fixed behind the card; only the bottom edge moves down
			height: RADIUS + extra * open.value,
			// hides the strip behind the card's rounded corners while collapsed
			opacity: interpolate(open.value, [0, 0.05], [0, 1], "clamp"),
		};
	});

	return (
		<View
			style={[
				styles.wrapper,
				{ marginTop: squareTop ? 0 : 2, marginBottom: squareBottom ? 0 : 2 },
			]}
		>
			<Card
				mode="elevated"
				style={[styles.card, radii]}
				onPress={expandable ? () => setExpanded((e) => !e) : undefined}
				accessibilityRole={expandable ? "button" : undefined}
				accessibilityState={expandable ? { expanded } : undefined}
				accessibilityLabel={`Bane ${lane}, ${name}, ${club}, ${swimClass}${HC ? ` ${HC}` : ""}, ${time}${diffText ? `, ${diffText}` : ""}${pctShown > 0 ? `, ${pctShown}%` : ""}`}
			>
				<View style={[styles.clipFill, radii]}>
					{/* progress fill; translucent, so the row stays readable on top of it */}
					<Animated.View
						pointerEvents="none"
						style={[styles.fill, { backgroundColor: theme.colors.primary }, fillStyle]}
					/>

					<View style={styles.row}>
						{/* lane badge */}
						<View style={[styles.badge, { backgroundColor: theme.colors.primary }]}>
							<Text variant="titleSmall" style={{ color: theme.colors.onPrimary, fontWeight: "bold" }}>
								{lane}
							</Text>
						</View>

						{/* main content */}
						<View style={styles.content}>
							<Text variant="titleMedium" numberOfLines={1}>
								{name}
							</Text>
							<Text variant="bodySmall" numberOfLines={1}>
								{club} ⋅ {swimClass} {HC}
							</Text>
						</View>

						{/* info tooltip, directly left of the time */}
						{text ? <InfoTooltip text={text} /> : null}

						{/* time, with the diff below it */}
						<View style={styles.times}>
							<Text variant="titleMedium" style={styles.time}>
								{time}
							</Text>
							{diffText ? (
								<Text variant="bodySmall" style={[styles.time, { color: diffColor, fontWeight: "bold" }]}>
									{diffText}
								</Text>
							) : null}
						</View>

						{expandable ? (
							<Animated.View style={chevronStyle}>
								<Icon source="chevron-right" size={22} color={theme.colors.onSurfaceVariant} />
							</Animated.View>
						) : null}
					</View>
				</View>
			</Card>

			{expandable ? (
				<Animated.View
					style={[
						styles.clip,
						{ backgroundColor: theme.colors.primary },
						squareBottom ? styles.clipSquareBottom : null,
						clipStyle,
					]}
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
	},
	card: {
		zIndex: 1, // keeps the card above the dropdown that slides out from behind it
	},
	clipFill: {
		overflow: "hidden", // clips the progress fill to the card's corners
	},
	fill: {
		position: "absolute",
		top: 0,
		bottom: 0,
		left: 0,
		opacity: 0.18, // translucent, so text and badge stay readable on top of it
	},
	row: {
		flexDirection: "row",
		alignItems: "center",
		gap: 10,
		paddingVertical: 4,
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
		gap: 1,
		alignItems: "flex-start",
	},
	classRow: {
		flexDirection: "row",
		alignItems: "center",
		gap: 6,
	},
	classText: {
		flexShrink: 1, // lets a long class name truncate instead of pushing the HC tag out
	},
	hcOutline: {
		borderWidth: 1,
		borderRadius: 4,
		paddingHorizontal: 4,
	},
	times: {
		alignItems: "flex-end",
		flexShrink: 0,
		gap: 1,
	},
	time: {
		fontVariant: ["tabular-nums"], // digits line up between rows
	},
	clip: {
		marginTop: -RADIUS, // constant: the top edge stays tucked behind the card
		overflow: "hidden",
		borderBottomLeftRadius: RADIUS,
		borderBottomRightRadius: RADIUS,
	},
	clipSquareBottom: {
		// the lane below continues right under the expanded content, so square it off
		borderBottomLeftRadius: 0,
		borderBottomRightRadius: 0,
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


