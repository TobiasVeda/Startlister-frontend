// components/DetailsCard.tsx
import React from "react";
import { StyleSheet, View } from "react-native";
import { Avatar, Card, Text, useTheme } from "react-native-paper";

export type DetailEntry = {
	label: string;
	value?: string | number | null;
};

export type HeaderCell = { th: string | number };
export type DataCell = { td?: string | number | null };
export type TableCell = HeaderCell | DataCell;
export type TableRow = TableCell[];

export interface DetailsCardProps {
	icon: string;
	header: string;
	entries?: TableRow[];
}

const BLANK = "-";
const MAX_LINES = 3;

export default function DetailsCard({
										icon,
										header,
										entries = [],
									}: DetailsCardProps) {
	const theme = useTheme();

	const labelWidth = 120;
	const cellAlign = "left";

	const renderRow = (row: TableRow, key: string) => (
		<View key={key} style={styles.row}>
			{row.map((cell, j) => {
				const isHeader = "th" in cell;
				const raw = "th" in cell ? cell.th : cell.td;
				const isEmpty = raw === undefined || raw === null || raw === "";
				const text = isEmpty ? (isHeader ? "" : BLANK) : String(raw);

				return (
					<Text
						key={j}
						variant="labelMedium"
						numberOfLines={MAX_LINES}
						style={[
							j === 0 ? { width: labelWidth } : { flex: 1, textAlign: cellAlign },
							isHeader && styles.th,
							isHeader && { color: theme.colors.primary },
						]}
					>
						{text}
					</Text>
				);
			})}
		</View>
	);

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
				{entries.length > 0 && (
					<View style={entries.length > 0 ? styles.tableGap : undefined}>
						{entries.map((row, i) => renderRow(row, `r-${i}`))}
					</View>
				)}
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
	th: {
		fontWeight: "bold",
	},
	tableGap: {
		marginTop: 8,
	},
});