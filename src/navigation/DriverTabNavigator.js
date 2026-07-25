import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text } from 'react-native';
import { font, vs } from '../theme/responsive';
import DriverDashboard from '../screens/driver/DriverDashboard';
import DriverProfileScreen from '../screens/driver/DriverProfileScreen';
import PublishRideScreen from '../screens/driver/PublishRideScreen';
import DriverRideRequestsScreen from '../screens/driver/DriverRideRequestsScreen';
import ConversationsScreen from '../screens/shared/ConversationsScreen';

const Tab = createBottomTabNavigator();

function TabIcon({ name, color, size }) {
  const icons = {
    AccueilConducteur: '🏠',
    PublierTrajet: '🚗',
    DemandesTrajet: '📋',
    MessagesConducteur: '💬',
    ProfilConducteur: '👤',
  };

  return <Text style={{ color, fontSize: size }}>{icons[name] || '•'}</Text>;
}

export default function DriverTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        // Pas de hauteur figée : React Navigation ajoute lui-même la zone de
        // sécurité (barre gestuelle Android, encoche iPhone).
        tabBarStyle: {
          backgroundColor: 'white',
          borderTopColor: '#eee',
          paddingTop: vs(6),
          paddingBottom: vs(6),
        },
        tabBarLabelStyle: { fontSize: font(11) },
        tabBarActiveTintColor: '#E60012',
        tabBarInactiveTintColor: '#999',
      }}
    >
      <Tab.Screen 
        name="AccueilConducteur" 
        component={DriverDashboard} 
        options={{
          tabBarLabel: 'Accueil',
          tabBarIcon: (props) => <TabIcon name="AccueilConducteur" {...props} />,
        }}
      />
      <Tab.Screen 
        name="PublierTrajet" 
        component={PublishRideScreen} 
        options={{
          tabBarLabel: 'Publier',
          tabBarIcon: (props) => <TabIcon name="PublierTrajet" {...props} />,
        }}
      />
      <Tab.Screen 
        name="DemandesTrajet" 
        component={DriverRideRequestsScreen} 
        options={{
          tabBarLabel: 'Demandes',
          tabBarIcon: (props) => <TabIcon name="DemandesTrajet" {...props} />,
        }}
      />
      <Tab.Screen
        name="MessagesConducteur"
        component={ConversationsScreen}
        options={{
          tabBarLabel: 'Messages',
          tabBarIcon: (props) => <TabIcon name="MessagesConducteur" {...props} />,
        }}
      />
      <Tab.Screen
        name="ProfilConducteur"
        component={DriverProfileScreen}
        options={{
          tabBarLabel: 'Profil',
          tabBarIcon: (props) => <TabIcon name="ProfilConducteur" {...props} />,
        }}
      />
    </Tab.Navigator>
  );
}
