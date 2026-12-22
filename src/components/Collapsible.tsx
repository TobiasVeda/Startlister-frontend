
import React from "react";
import { StyleSheet, View } from "react-native";
import { Icon, Text, TouchableRipple, useTheme } from "react-native-paper";
import Animated, {
	useAnimatedStyle,
	useDerivedValue,
	withTiming,
} from "react-native-reanimated";

const RADIUS = 12;

export interface CollapsibleProps {
	title: string;
	rightText?: string;
	isExpanded: boolean;
	onStateChange: (isExpanded: boolean) => void;
}

export function Collapsible({
								title,
								rightText,
								isExpanded,
								onStateChange,
							}: CollapsibleProps) {
	const theme = useTheme();

	const rotation = useDerivedValue(
		() => withTiming(isExpanded ? 90 : 0, { duration: 200 }),
		[isExpanded]
	);

	const chevronStyle = useAnimatedStyle(() => ({
		transform: [{ rotate: `${rotation.value}deg` }],
	}));

	return (
		<TouchableRipple
			onPress={() => onStateChange(!isExpanded)}
			accessibilityRole="button"
			accessibilityState={{ expanded: isExpanded }}
			style={[
				styles.header,
				{ backgroundColor: theme.colors.secondary },
			]}
		>
			<View style={styles.row}>
				<Animated.View style={chevronStyle}>
					<Icon
						source="chevron-right"
						size={22}
						color={theme.colors.onSecondary}
					/>
				</Animated.View>

				<Text
					variant="titleSmall"
					style={[
						styles.title,
						{ color: theme.colors.onSecondary },
					]}
					numberOfLines={1}
				>
					{title}
				</Text>

				{rightText ? (
					<Text
						variant="titleSmall"
						style={{ color: theme.colors.onSecondary }}
					>
						{rightText}
					</Text>
				) : null}
			</View>
		</TouchableRipple>
	);
}

const styles = StyleSheet.create({
	header: {
		marginHorizontal: 2,
		marginVertical: 3,
		borderRadius: RADIUS,
		paddingVertical: 8,
		paddingHorizontal: 12,
	},
	row: {
		flexDirection: "row",
		alignItems: "center",
		gap: 8,
	},
	title: {
		flex: 1,
	},
});
