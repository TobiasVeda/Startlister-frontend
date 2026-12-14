import React, { useEffect, useState } from "react";
import { LayoutChangeEvent, StyleSheet, View } from "react-native";
import { Card, Icon, IconButton, Text, useTheme } from "react-native-paper";
import Animated, {
	cancelAnimation,
	Easing,
	FadeInUp,
	FadeOutUp,
	interpolate,
	useAnimatedStyle,
	useSharedValue,
	withRepeat,
	withTiming,
} from "react-native-reanimated";

const BAR_HEIGHT = 3;
const SEGMENT_RATIO = 0.4;
const CYCLE_DURATION_MS = 1400;
const ICON_SIZE = 24;
const CLOSE_SIZE = 20;
// Space reserved (without affecting layout) so the dismiss button stays tappable on Android
const POPUP_TOUCH_AREA = 160;

type LoadingBarProps = {
	/** Whether the bar is animating. When false it blends into the navbar. */
	visible: boolean;
	/** Whether the error popup is shown. */
	showError?: boolean;
	/** Text displayed in the error popup. */
	errorText?: string;
	/** Called when the cross is pressed. Use it to set showError to false. */
	onDismiss?: () => void;
	/** Navbar background color. Defaults to theme.colors.surface (Paper Appbar). */
	navbarColor?: string;
};

export default function LoadingBar({
									   visible,
									   showError = false,
									   errorText = "",
									   onDismiss,
									   navbarColor,
								   }: LoadingBarProps) {
	const theme = useTheme();
	const [width, setWidth] = useState(0);
	const progress = useSharedValue(0);

	const backgroundColor = navbarColor ?? "transparent";
	const segmentWidth = width * SEGMENT_RATIO;

	useEffect(() => {
		if (visible && width > 0) {
			progress.value = 0;
			progress.value = withRepeat(
				withTiming(1, {
					duration: CYCLE_DURATION_MS,
					easing: Easing.inOut(Easing.quad),
				}),
				-1,
				false
			);
		} else {
			cancelAnimation(progress);
			progress.value = 0;
		}

		return () => cancelAnimation(progress);
	}, [visible, width, progress]);

	const segmentStyle = useAnimatedStyle(() => ({
		transform: [
			{
				translateX: interpolate(progress.value, [0, 1], [-segmentWidth, width]),
			},
		],
	}));

	const onLayout = (event: LayoutChangeEvent) => {
		setWidth(event.nativeEvent.layout.width);
	};

	return (
		<View style={styles.wrapper} pointerEvents="box-none">
			<View
				onLayout={onLayout}
				style={[
					styles.track,
					{
						backgroundColor: visible
							? "transparent"
							: backgroundColor,
					},
				]}
			>
				{visible && (
					<Animated.View
						style={[
							styles.segment,
							{ width: segmentWidth, backgroundColor: theme.colors.primary },
							segmentStyle,
						]}
					/>
				)}
			</View>

			{showError && (
				<Animated.View
					entering={FadeInUp.duration(200)}
					exiting={FadeOutUp.duration(150)}
					style={styles.popup}
				>
					<Card style={{ backgroundColor: theme.colors.errorContainer }}>
						<View style={[styles.row, {height: 50}]}>
							<Icon
								source="alert-outline"
								size={ICON_SIZE}
								color={theme.colors.error}
							/>
							<Text
								variant="titleMedium"
								numberOfLines={3}
								style={[styles.text, { color: theme.colors.error }]}
							>
								&nbsp;&nbsp;{errorText}
							</Text>
							<IconButton
								icon="window-close"
								size={CLOSE_SIZE}
								iconColor={theme.colors.error}
								onPress={onDismiss}
								style={styles.closeButton}
							/>
						</View>
					</Card>
				</Animated.View>
			)}
		</View>
	);
}

const styles = StyleSheet.create({
	// Tall touch area cancelled out by the negative margin, so nothing below shifts
	wrapper: {
		width: "100%",
		height: BAR_HEIGHT + POPUP_TOUCH_AREA,
		marginBottom: -POPUP_TOUCH_AREA,
		zIndex: 10,
		elevation: 10,
	},
	track: {
		width: "100%",
		height: BAR_HEIGHT,
		overflow: "hidden",
	},
	segment: {
		position: "absolute",
		top: 0,
		bottom: 0,
		left: 0,
	},
	popup: {
		position: "absolute",
		top: BAR_HEIGHT + 6,
		left: 12,
		right: 12,
	},
	row: {
		flexDirection: "row",
		alignItems: "center",
		paddingLeft: 12,
		paddingRight: 2,
		paddingVertical: 2,
	},
	text: {
		flex: 1,
		marginLeft: 8,
		marginRight: 4,
	},
	closeButton: {
		margin: 0,
		width: 32,
		height: 32,
	},
});