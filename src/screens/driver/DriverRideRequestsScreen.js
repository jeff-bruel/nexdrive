import React, { useCallback, useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { gutter, contentWidthStyle } from '../../theme/responsive';
import { useFocusEffect } from '@react-navigation/native';
import { colors, cardShadow } from '../../theme/colors';
import { alerts } from '../../components/alerts/alertBus';
import * as requests from '../../api/requests';
import { getUserId } from '../../utils/session';
import { formatDate, formatTime } from '../../utils/format';

export default function DriverRideRequestsScreen({ navigation }) {
  const [rideRequests, setRideRequests] = useState([]);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await requests.listRequests();
      setRideRequests(res.requests || []);
    } catch (e) {
      alerts.error('Chargement impossible', e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const handleAcceptRequest = async (requestId) => {
    const confirmed = await alerts.confirm(
      'Accepter la demande',
      'Êtes-vous sûr de vouloir accepter cette demande de trajet ?'
    );
    if (!confirmed) return;

    try {
      await requests.acceptRequest({ request_id: requestId, driver_id: getUserId() });
    } catch (e) {
      alerts.error('Action impossible', e.message);
      return;
    }

    setRideRequests((prev) => prev.filter((req) => req.id !== requestId));
    // Son de succès joué automatiquement par l'alerte "success".
    await alerts.success('Demande acceptée', 'Le passager a été notifié.');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>← Retour</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Demandes de trajet</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor={colors.primary} />}
      >
        {rideRequests.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Aucune demande de trajet pour le moment</Text>
          </View>
        ) : (
          rideRequests.map((request) => (
            <View key={request.id} style={styles.requestCard}>
              <View style={styles.requestHeader}>
                <Text style={styles.passengerName}>{request.passenger_name}</Text>
              </View>

              <View style={styles.requestDetails}>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Départ:</Text>
                  <Text style={styles.detailValue}>{request.departure}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Destination:</Text>
                  <Text style={styles.detailValue}>{request.destination}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Date:</Text>
                  <Text style={styles.detailValue}>
                    {formatDate(request.req_date)}{request.req_time ? ` - ${formatTime(request.req_time)}` : ''}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Passagers:</Text>
                  <Text style={styles.detailValue}>{request.passengers}</Text>
                </View>
                {request.notes ? (
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Remarques:</Text>
                    <Text style={styles.detailValue}>{request.notes}</Text>
                  </View>
                ) : null}
              </View>

              <TouchableOpacity
                style={styles.acceptButton}
                onPress={() => handleAcceptRequest(request.id)}
              >
                <Text style={styles.acceptButtonText}>Accepter la demande</Text>
              </TouchableOpacity>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: gutter
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 40,
    ...contentWidthStyle
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 20,
    marginBottom: 30
  },
  backButton: {
    color: colors.primary,
    fontSize: 18,
    fontWeight: '600',
    marginRight: 20
  },
  title: {
    color: colors.textPrimary,
    fontSize: 24,
    fontWeight: 'bold'
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 100
  },
  emptyText: {
    color: colors.textSecondary,
    fontSize: 18,
    textAlign: 'center'
  },
  requestCard: {
    backgroundColor: colors.surface,
    borderRadius: 15,
    padding: 20,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: colors.border,
    ...cardShadow
  },
  requestHeader: {
    marginBottom: 15
  },
  passengerName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textPrimary
  },
  requestDetails: {
    marginBottom: 15
  },
  detailRow: {
    flexDirection: 'row',
    marginBottom: 8
  },
  detailLabel: {
    fontSize: 16,
    color: colors.textSecondary,
    width: 120
  },
  detailValue: {
    fontSize: 16,
    color: colors.textPrimary,
    flex: 1
  },
  acceptButton: {
    backgroundColor: colors.primary,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center'
  },
  acceptButtonText: {
    color: colors.textOnPrimary,
    fontSize: 16,
    fontWeight: 'bold'
  }
});
