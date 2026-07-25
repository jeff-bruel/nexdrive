import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text, StyleSheet } from 'react-native';
import { font, vs } from '../theme/responsive';
import PassengerDashboard from '../screens/passenger/PassengerDashboard';
import PassengerProfileScreen from '../screens/passenger/PassengerProfileScreen';
import PassengerRideRequestScreen from '../screens/passenger/PassengerRideRequestScreen';
import SearchRideScreen from '../screens/passenger/SearchRideScreen';
import ConversationsScreen from '../screens/shared/ConversationsScreen';

const Tab = createBottomTabNavigator();

function TabIcon({ name, color, size }) {
  const icons = {
    AccueilPassager: '🏠',
    DemanderTrajet: '➕',
    RechercherTrajet: '🔍',
    MessagesPassager: '💬',
    ProfilPassager: '👤',
  };

  return <Text style={{ color, fontSize: size }}>{icons[name] || '•'}</Text>;
}

export default function PassengerTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabLabel,
        tabBarActiveTintColor: '#E60012',
        tabBarInactiveTintColor: '#999',
      }}
    >
      <Tab.Screen 
        name="AccueilPassager" 
        component={PassengerDashboard} 
        options={{
          tabBarLabel: 'Accueil',
          tabBarIcon: (props) => <TabIcon name="AccueilPassager" {...props} />,
        }}
      />
      <Tab.Screen 
        name="DemanderTrajet" 
        component={PassengerRideRequestScreen} 
        options={{
          tabBarLabel: 'Demander',
          tabBarIcon: (props) => <TabIcon name="DemanderTrajet" {...props} />,
        }}
      />
      <Tab.Screen 
        name="RechercherTrajet" 
        component={SearchRideScreen} 
        options={{
          tabBarLabel: 'Rechercher',
          tabBarIcon: (props) => <TabIcon name="RechercherTrajet" {...props} />,
        }}
      />
      <Tab.Screen
        name="MessagesPassager"
        component={ConversationsScreen}
        options={{
          tabBarLabel: 'Messages',
          tabBarIcon: (props) => <TabIcon name="MessagesPassager" {...props} />,
        }}
      />
      <Tab.Screen
        name="ProfilPassager"
        component={PassengerProfileScreen}
        options={{
          tabBarLabel: 'Profil',
          tabBarIcon: (props) => <TabIcon name="ProfilPassager" {...props} />,
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  // Pas de hauteur figée : React Navigation ajoute lui-même la zone de sécurité
  // (barre gestuelle Android, encoche iPhone), ce qu'un `height: 60` écrasait.
  tabBar: {
    backgroundColor: 'white',
    borderTopColor: '#eee',
    paddingTop: vs(6),
    paddingBottom: vs(6),
  },
  // Police réduite sur petit écran : « Rechercher » reste lisible en entier.
  tabLabel: {
    fontSize: font(11),
  },
});
