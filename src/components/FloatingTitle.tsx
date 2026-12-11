import { StyleSheet, View, useWindowDimensions } from "react-native";
import { Card, Portal, Text, useTheme } from "react-native-paper";
import React from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useIsFocused } from "expo-router";

export interface Props {
	text: string;
}

export default function FloatingTitle(props: Props) {
	const { text } = props;
	const insets = useSafeAreaInsets();
	const theme = useTheme();
	const isFocused = useIsFocused();
	const { width } = useWindowDimensions();

	if (!isFocused) {
		return null;
	}

	return (
		<Portal>
			<Card
				mode="elevated"
				style={[
					styles.card,
					{ top: insets.top + 72, maxWidth: width - 200},
				]}
			>
				<View style={styles.row}>
					<Text
						numberOfLines={1}
						ellipsizeMode="tail"
						style={[styles.text, { color: theme.colors.onBackground }]}
					>
						{text}
					</Text>
				</View>
			</Card>
		</Portal>
	);
}

const styles = StyleSheet.create({
	card: {
		position: "absolute",
		left: 8,
	},
	row: {
		flexDirection: "row",
		alignItems: "center",
		gap: 10,
		height: 30,
		marginVertical: 4,
		paddingLeft: 16,
		paddingRight: 12,
	},
	text: {
		flexShrink: 1,
	},
});