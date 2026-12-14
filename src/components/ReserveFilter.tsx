import React from "react";
import { StyleSheet, View } from "react-native";
import { Card, IconButton, Switch, Text, useTheme } from "react-native-paper";
import Slider from "@react-native-community/slider";
import Color from "color";
import Animated, {
	interpolate,
	useAnimatedStyle,
	useDerivedValue,
	useSharedValue,
	withTiming,
} from "react-native-reanimated";
import { RADIUS } from "@/components/StartListItem";

const MIN = 0; // -1 means "all"
const MAX = 26;

export interface TestProps {
	showDeletions: boolean;
	onShowDeletionsChange: (value: boolean) => void;
	showReserves: boolean;
	onShowReservesChange: (value: boolean) => void;
	reserveCount: number;
	onReserveCountChange: (value: number) => void;
}

export default function ReserveFilter(props: TestProps) {
	const {
		showDeletions,
		onShowDeletionsChange,
		showReserves,
		onShowReservesChange,
		reserveCount,
		onReserveCountChange,
	} = props;
	const theme = useTheme();

	// 0 = collapsed, 1 = expanded
	const progress = useDerivedValue(
		() => withTiming(showReserves ? 1 : 0, { duration: 220 }),
		[showReserves]
	);
	const contentHeight = useSharedValue(0);

	const clipStyle = useAnimatedStyle(() => {
		const extra = Math.max(contentHeight.value - RADIUS, 0);
		return {
			// top edge is fixed behind the card; only the bottom edge moves down
			height: RADIUS + extra * progress.value,
			// hides the strip behind the card's rounded corners while collapsed
			opacity: interpolate(progress.value, [0, 0.05], [0, 1], "clamp"),
		};
	});

	const subtitle = () => {
		if (reserveCount === 0) {
			return "Viser ingen reserver";
		} else if (reserveCount === MAX) {
			return "Viser alle reserver";
		}
		return `Viser ${reserveCount} reserve${reserveCount > 1 ? "r" : ""}`;
	};

	const onPrimary = theme.colors.onPrimary;
	const buttonBackground = Color(onPrimary).alpha(0.2).rgb().string();
	const trackBackground = Color(onPrimary).alpha(0.35).rgb().string();

	return (
		<View style={styles.wrapper}>
			<Card mode="elevated" style={styles.card}>
				<View style={styles.content}>
					<View style={styles.row}>
						<Text variant="bodyLarge">Vis strykinger</Text>
						<Switch value={showDeletions} onValueChange={onShowDeletionsChange} />
					</View>

					<View style={styles.row}>
						<Text variant="bodyLarge">Vis reserver</Text>
						<Switch value={showReserves} onValueChange={onShowReservesChange} />
					</View>
				</View>
			</Card>

			<Animated.View
				style={[styles.clip, { backgroundColor: theme.colors.primary }, clipStyle]}
				pointerEvents={showReserves ? "auto" : "none"}
				accessibilityElementsHidden={!showReserves}
				importantForAccessibility={showReserves ? "auto" : "no-hide-descendants"}
			>
				{/* absolute, so it keeps its natural height while the clip is shorter */}
				<View
					style={styles.dropdown}
					onLayout={(e) => {
						contentHeight.value = e.nativeEvent.layout.height;
					}}
				>
					<Text variant="bodySmall" style={{ color: onPrimary }}>
						{subtitle()}
					</Text>

					<View style={styles.sliderRow}>
						<IconButton
							icon="minus"
							mode="contained"
							size={20}
							containerColor={buttonBackground}
							iconColor={onPrimary}
							disabled={reserveCount <= MIN}
							onPress={() => onReserveCountChange(Math.max(MIN, reserveCount - 1))}
						/>
						<Slider
							style={styles.slider}
							step={1}
							value={reserveCount}
							onValueChange={onReserveCountChange}
							minimumValue={MIN}
							maximumValue={MAX}
							thumbTintColor={onPrimary}
							minimumTrackTintColor={onPrimary}
							maximumTrackTintColor={trackBackground}
						/>
						<IconButton
							icon="plus"
							mode="contained"
							size={20}
							containerColor={buttonBackground}
							iconColor={onPrimary}
							disabled={reserveCount >= MAX}
							onPress={() => onReserveCountChange(Math.min(MAX, reserveCount + 1))}
						/>
					</View>
				</View>
			</Animated.View>
		</View>
	);
}

const styles = StyleSheet.create({
	wrapper: {
		marginHorizontal: 2,
		marginVertical: 3,
	},
	card: {
		borderRadius: RADIUS,
		zIndex: 1, // keeps the card above the panel that slides out from behind it
	},
	content: {
		paddingVertical: 0,
		paddingHorizontal: 16,
		gap: 0,
	},
	row: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		minHeight: 40,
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
	},
	sliderRow: {
		flexDirection: "row",
		alignItems: "center",
		gap: 4,
	},
	slider: {
		flex: 1,
		height: 40,
	},
});