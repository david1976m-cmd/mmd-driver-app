import { BriefcaseBusiness, Clock3, MapPin, Users } from "lucide-react-native";
import React, { memo } from "react";
import { StyleSheet, Text, View } from "react-native";

import { palette } from "@/constants/colors";
import type { AssignedRideSummary } from "@/types/matchmydriver";
import { formatRideDate } from "@/utils/formatting";

type AssignedRideCardProps = {
  ride: AssignedRideSummary;
};

function AssignedRideCardComponent({ ride }: AssignedRideCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.reference}>
          <BriefcaseBusiness size={15} color={palette.primary} />
          <Text style={styles.referenceText}>Opdracht {ride.reference}</Text>
        </View>
        <Text style={styles.status}>Toegewezen</Text>
      </View>

      <View style={styles.route}>
        <View style={styles.addressRow}>
          <MapPin size={16} color={palette.primary} />
          <Text style={styles.address}>{ride.pickupAddress}</Text>
        </View>
        <View style={styles.addressRow}>
          <MapPin size={16} color={palette.success} />
          <Text style={styles.address}>{ride.destinationAddress}</Text>
        </View>
      </View>

      <View style={styles.details}>
        {ride.pickupAt ? (
          <View style={styles.detail}>
            <Clock3 size={15} color={palette.gray} />
            <Text style={styles.detailText}>{formatRideDate(ride.pickupAt)}</Text>
          </View>
        ) : null}
        {ride.passengerCount !== undefined ? (
          <View style={styles.detail}>
            <Users size={15} color={palette.gray} />
            <Text style={styles.detailText}>
              {ride.passengerCount} passagier{ride.passengerCount === 1 ? "" : "s"}
            </Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}

export const AssignedRideCard = memo(AssignedRideCardComponent);

const styles = StyleSheet.create({
  card: {
    backgroundColor: palette.white,
    borderColor: palette.border,
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    gap: 14,
    shadowColor: "#1e3a8a",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },
  reference: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flexShrink: 1,
  },
  referenceText: { color: palette.primary, fontSize: 13, fontWeight: "700" },
  status: {
    color: palette.success,
    backgroundColor: "#ecfdf5",
    fontSize: 12,
    fontWeight: "700",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  route: { gap: 10 },
  addressRow: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
  address: { flex: 1, color: palette.text, fontSize: 15, lineHeight: 21, fontWeight: "600" },
  details: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  detail: { flexDirection: "row", alignItems: "center", gap: 6 },
  detailText: { color: palette.gray, fontSize: 13, fontWeight: "600" },
});
