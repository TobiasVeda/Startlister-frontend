import {Avatar, FAB, Portal} from "react-native-paper";
import React, {useMemo, useState} from "react";
import {useLocalSearchParams, useRouter, useSegments} from "expo-router";
import {StyleSheet} from "react-native";



export default function NavFAB() {
	const router = useRouter();
	const segments = useSegments();
	const { meetId } = useLocalSearchParams<{meetId:string}>();


	const SingleFAB = () => {
		if (segments.length <= 4) {
			return (<></>);
		}

		return (
			<FAB
				icon="undo-variant"
				style={styles.fab}
				label={"Stevnedetaljer"}
				onPress={() => router.dismissTo("/stevne/" + meetId)}
			/>
		);
	};
	
	return (
		<SingleFAB/>
	);
}

const styles = StyleSheet.create({
	fab: {
		position: 'absolute',
		margin: 16,
		right: 0,
		bottom: 0,
	},
})