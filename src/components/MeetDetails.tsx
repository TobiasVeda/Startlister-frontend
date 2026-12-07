// components/DetailsCard.tsx
import React from "react";
import { StyleSheet, View } from "react-native";
import { Avatar, Card, Text, useTheme } from "react-native-paper";

export type DetailEntry = {
	label: string;
	value?: string | number | null;
};

export interface DetailsCardProps {
	icon: string;
	header: string;
	entries: DetailEntry[];
	labelWidth?: number;
}

const BLANK = "-";
const MAX_LINES = 3;

export default function DetailsCard({ icon, header, entries, labelWidth = 120 }: DetailsCardProps) {
	const theme = useTheme();

	return (
		<Card mode="elevated" style={styles.card}>
			<Card.Title
				title={header}
				titleNumberOfLines={MAX_LINES}
				left={() => (
					<Avatar.Icon
						size={40}
						icon={icon}
						style={{ backgroundColor: theme.colors.primary, marginTop: -7 }}
					/>
				)}
			/>
			<View
				style={{
					borderTopColor: theme.colors.primary,
					borderTopWidth: StyleSheet.hairlineWidth,
					marginTop: -9,
					marginBottom: 9,
				}}
			/>
			<Card.Content style={styles.content}>
				{entries.map((entry, i) => {
					const empty = entry.value === undefined || entry.value === null || entry.value === "";

					return (
						<View key={`${entry.label}-${i}`} style={styles.row}>
							<Text
								variant="labelMedium"
								numberOfLines={MAX_LINES}
								style={[styles.label, { width: labelWidth, color: theme.colors.primary }]}
							>
								{entry.label}
							</Text>
							<Text variant="labelMedium" numberOfLines={MAX_LINES} style={styles.value}>
								{empty ? BLANK : String(entry.value)}
							</Text>
						</View>
					);
				})}
			</Card.Content>
		</Card>
	);
}

const styles = StyleSheet.create({
	card: {
		margin: 2,
	},
	content: {
		marginBottom: -10,
	},
	row: {
		flexDirection: "row",
	},
	label: {
		fontWeight: "bold",
	},
	value: {
		flex: 1, // takes the remaining width and wraps inside it instead of overflowing
	},
});