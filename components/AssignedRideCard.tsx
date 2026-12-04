import { BriefcaseBusiness, Clock3, MapPin, Trash2, Users } from "lucide-react-native";
import React, { memo, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";

import { palette } from "@/constants/colors";
import type { AssignedRideSummary } from "@/types/matchmydriver";
import { formatRideDate } from "@/utils/formatting";

type AssignedRideCardProps = {
  ride: AssignedRideSummary;
  isRemoving: boolean;
  onRemove: () => Promise<void>;
};

function AssignedRideCardComponent({ ride, isRemoving, onRemove }: AssignedRideCardProps) {
  const [isConfirmingRemoval, setIsConfirmingRemoval] = useState<boolean>(false);
  const [removalError, setRemovalError] = useState<string | null>(null);

  const confirmRemoval = async (): Promise<void> => {
    setRemovalError(null);
    try {
      await onRemove();
    } catch {
      setRemovalError("De opdracht kon niet uit uw overzicht worden verwijderd. Probeer het opnieuw.");
    }
  };

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.reference}>
          <BriefcaseBusiness size={15} color={palette.primary} />
          <Text style={styles.referenceText}>Opdracht {ride.reference}</Text>
        </View>
        <View style={styles.headerActions}>
          <Text style={styles.status}>Toegewezen</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Verwijder opdracht ${ride.reference} uit uw overzicht`}
            accessibilityHint="De rit blijft toegewezen op MatchMyDriver."
            disabled={isRemoving}
            hitSlop={8}
            onPress={() => {
              setRemovalError(null);
              setIsConfirmingRemoval(true);
            }}
            style={styles.removeButton}
            testID={`remove-assigned-ride-${ride.id}`}
          >
            <Trash2 size={19} color={isRemoving ? palette.textMuted : palette.danger} />
          </Pressable>
        </View>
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

      {isConfirmingRemoval ? (
        <View style={styles.removeConfirmation}>
          <Text style={styles.removeConfirmationTitle}>Uit dit app-overzicht verwijderen?</Text>
          <Text style={styles.removeConfirmationText}>
            Alleen op dit toestel verborgen. De rit blijft toegewezen op MatchMyDriver.
          </Text>
          {removalError ? <Text style={styles.removeError}>{removalError}</Text> : null}
          <View style={styles.confirmationActions}>
            <Pressable
              accessibilityRole="button"
              disabled={isRemoving}
              onPress={() => setIsConfirmingRemoval(false)}
              style={styles.confirmationButton}
              testID={`cancel-remove-assigned-ride-${ride.id}`}
            >
              <Text style={styles.cancelText}>Annuleren</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              disabled={isRemoving}
              onPress={() => void confirmRemoval()}
              style={styles.confirmationButton}
              testID={`confirm-remove-assigned-ride-${ride.id}`}
            >
              {isRemoving ? (
                <ActivityIndicator size="small" color={palette.danger} />
              ) : (
                <Text style={styles.removeText}>Verwijderen</Text>
              )}
            </Pressable>
          </View>
        </View>
      ) : null}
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
  headerActions: { flexDirection: "row", alignItems: "center", gap: 6 },
  removeButton: { minWidth: 44, minHeight: 44, alignItems: "center", justifyContent: "center" },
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
  removeConfirmation: {
    borderTopWidth: 1,
    borderTopColor: palette.borderSoft,
    paddingTop: 12,
    gap: 7,
  },
  removeConfirmationTitle: { color: palette.text, fontSize: 14, fontWeight: "700" },
  removeConfirmationText: { color: palette.gray, fontSize: 13, lineHeight: 18 },
  removeError: { color: palette.danger, fontSize: 13, lineHeight: 18 },
  confirmationActions: { flexDirection: "row", justifyContent: "flex-end", gap: 8, marginTop: 2 },
  confirmationButton: {
    minHeight: 40,
    minWidth: 88,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 8,
  },
  cancelText: { color: palette.gray, fontSize: 14, fontWeight: "600" },
  removeText: { color: palette.danger, fontSize: 14, fontWeight: "700" },
});
