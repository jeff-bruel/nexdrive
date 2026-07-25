import React, { useCallback, useState } from 'react';
import { StyleSheet, View, Text, Image, TouchableOpacity } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { colors, cardShadow } from '../../theme/colors';
import { font, ms, vs, isShortDevice } from '../../theme/responsive';
import Screen from '../../components/Screen';
import { alerts } from '../../components/alerts/alertBus';
import { clearSession, getUser, getUserId } from '../../utils/session';
import * as profileApi from '../../api/profile';
import StarRating from '../../components/StarRating';

export default function DriverProfileScreen({ navigation }) {
  const sessionUser = getUser();
  const [profile, setProfile] = useState(sessionUser);
  const [vehicle, setVehicle] = useState(null);
  const avatarSource = profile?.photo ? { uri: profile.photo } : require('../../../assets/logo.png');

  const load = useCallback(async () => {
    const id = getUserId();
    if (!id) return;
    try {
      const res = await profileApi.getProfile(id);
      if (res?.user) setProfile(res.user);
      setVehicle(res?.vehicle || null);
    } catch (e) {
      // silencieux : on garde les infos de session
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const handleLogout = async () => {
    const confirmed = await alerts.confirm('Déconnexion', 'Êtes-vous sûr de vouloir vous déconnecter ?');
    if (!confirmed) return;
    clearSession();
    navigation.reset({ index: 0, routes: [{ name: 'Welcome' }] });
  };

  const name = profile?.full_name || 'Conducteur';
  const email = profile?.email || '';
  const car = [vehicle?.brand, vehicle?.model].filter(Boolean).join(' ');
  const plate = vehicle?.plate_number || '';
  const carLine = [car, plate].filter(Boolean).join(' - ');

  return (
    <Screen scroll keyboard={false} contentContainerStyle={styles.scroll}>
      <View style={styles.header}>
        <Text style={styles.title}>Mon Profil</Text>
      </View>

      <View style={styles.profileInfo}>
        <Image source={avatarSource} style={styles.avatar} />
        <Text style={styles.name}>{name}</Text>
        {email ? <Text style={styles.email}>{email}</Text> : null}
        {carLine ? <Text style={styles.carInfo}>{carLine}</Text> : null}
        <TouchableOpacity
          style={styles.ratingRow}
          onPress={() => navigation.navigate('Reviews')}
        >
          <StarRating value={profile?.rating_avg || 0} size={18} showValue count={profile?.rating_count || 0} />
        </TouchableOpacity>
      </View>

      <View style={styles.menu}>
        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => navigation.navigate('EditProfile', {
            role: 'driver',
            name,
            email,
            phone: profile?.phone || '',
            car,
            plate,
            photo: profile?.photo || null,
          })}
        >
          <Text style={styles.menuItemText}>Modifier mon profil</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('Reviews')}>
          <Text style={styles.menuItemText}>Mes avis reçus</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('Documents')}>
          <Text style={styles.menuItemText}>Mes documents (vérification)</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('EmergencyContacts')}>
          <Text style={styles.menuItemText}>Contacts d'urgence (SOS)</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('DriverPublishedRides')}>
          <Text style={styles.menuItemText}>Mes trajets publiés</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('DriverBookings')}>
          <Text style={styles.menuItemText}>Mes réservations</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('PaymentMethods')}>
          <Text style={styles.menuItemText}>Modes de paiement</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('Settings')}>
          <Text style={styles.menuItemText}>Paramètres</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuItemLast} onPress={handleLogout}>
          <Text style={styles.logoutItemText}>Déconnexion</Text>
        </TouchableOpacity>
      </View>
    </Screen>
  );
}

// L'avatar est plus discret sur un écran court : le menu reste visible sans
// avoir à faire défiler.
const AVATAR = isShortDevice ? ms(88) : ms(112);

const styles = StyleSheet.create({
  scroll: {
    paddingTop: vs(24),
    paddingBottom: vs(30)
  },
  header: {
    alignItems: 'center',
    marginBottom: vs(24)
  },
  title: {
    color: colors.textPrimary,
    fontSize: font(27),
    fontWeight: 'bold'
  },
  profileInfo: {
    alignItems: 'center',
    marginBottom: vs(26)
  },
  avatar: {
    width: AVATAR,
    height: AVATAR,
    borderRadius: AVATAR / 2,
    marginBottom: vs(16),
    backgroundColor: colors.surfaceAlt
  },
  name: {
    color: colors.textPrimary,
    fontSize: font(23),
    fontWeight: 'bold',
    marginBottom: vs(4),
    textAlign: 'center'
  },
  email: {
    color: colors.textSecondary,
    fontSize: font(15),
    marginBottom: vs(4),
    textAlign: 'center'
  },
  carInfo: {
    color: colors.textSecondary,
    fontSize: font(15),
    textAlign: 'center'
  },
  ratingRow: {
    marginTop: vs(12)
  },
  menu: {
    backgroundColor: colors.surface,
    borderRadius: ms(20),
    paddingHorizontal: ms(20),
    paddingVertical: ms(6),
    borderWidth: 1,
    borderColor: colors.border,
    ...cardShadow
  },
  menuItem: {
    paddingVertical: ms(15),
    borderBottomWidth: 1,
    borderBottomColor: colors.border
  },
  menuItemLast: {
    paddingVertical: ms(15)
  },
  menuItemText: {
    fontSize: font(17),
    color: colors.textPrimary
  },
  logoutItemText: {
    fontSize: font(17),
    fontWeight: 'bold',
    color: colors.primary
  }
});
