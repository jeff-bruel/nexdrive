import { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import WelcomeScreen from './src/screens/auth/WelcomeScreen';
import ProfileChoiceScreen from './src/screens/auth/ProfileChoiceScreen';
import PrivacyPolicyScreen from './src/screens/auth/PrivacyPolicyScreen';
import LoginScreen from './src/screens/auth/LoginScreen';
import PassengerSignupScreen from './src/screens/auth/PassengerSignupScreen';
import DriverSignupScreen from './src/screens/auth/DriverSignupScreen';
import PassengerTabNavigator from './src/navigation/PassengerTabNavigator';
import DriverTabNavigator from './src/navigation/DriverTabNavigator';
import RealTimeTrackingScreen from './src/screens/shared/RealTimeTrackingScreen';
import ChatScreen from './src/screens/shared/ChatScreen';
import LeaveReviewScreen from './src/screens/shared/LeaveReviewScreen';
import ReviewsScreen from './src/screens/shared/ReviewsScreen';
import EmergencyContactsScreen from './src/screens/shared/EmergencyContactsScreen';
import DocumentsScreen from './src/screens/shared/DocumentsScreen';
import PassengerMyRidesScreen from './src/screens/passenger/PassengerMyRidesScreen';
import PassengerMyBookingsScreen from './src/screens/passenger/PassengerMyBookingsScreen';
import DriverPublishedRidesScreen from './src/screens/driver/DriverPublishedRidesScreen';
import DriverBookingsScreen from './src/screens/driver/DriverBookingsScreen';
import SettingsScreen from './src/screens/shared/SettingsScreen';
import EditProfileScreen from './src/screens/shared/EditProfileScreen';
import SearchingScreen from './src/screens/shared/SearchingScreen';
import PaymentMethodsScreen from './src/screens/shared/PaymentMethodsScreen';
import SweetAlertHost from './src/components/alerts/SweetAlertHost';
import { initVoice } from './src/utils/voice';

const Stack = createNativeStackNavigator();

export default function App() {
  useEffect(() => {
    initVoice();
  }, []);

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="Welcome"
          screenOptions={{ headerShown: false }}
        >
          <Stack.Screen name="Welcome" component={WelcomeScreen} />
          <Stack.Screen name="ProfileChoice" component={ProfileChoiceScreen} />
          <Stack.Screen name="PrivacyPolicy" component={PrivacyPolicyScreen} />
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="PassengerSignup" component={PassengerSignupScreen} />
          <Stack.Screen name="DriverSignup" component={DriverSignupScreen} />
          <Stack.Screen name="PassengerTabs" component={PassengerTabNavigator} />
          <Stack.Screen name="DriverTabs" component={DriverTabNavigator} />
          <Stack.Screen name="RealTimeTracking" component={RealTimeTrackingScreen} />
          <Stack.Screen name="Chat" component={ChatScreen} />
          <Stack.Screen name="LeaveReview" component={LeaveReviewScreen} />
          <Stack.Screen name="Reviews" component={ReviewsScreen} />
          <Stack.Screen name="EmergencyContacts" component={EmergencyContactsScreen} />
          <Stack.Screen name="Documents" component={DocumentsScreen} />
          <Stack.Screen name="PassengerMyRides" component={PassengerMyRidesScreen} />
          <Stack.Screen name="PassengerMyBookings" component={PassengerMyBookingsScreen} />
          <Stack.Screen name="DriverPublishedRides" component={DriverPublishedRidesScreen} />
          <Stack.Screen name="DriverBookings" component={DriverBookingsScreen} />
          <Stack.Screen name="Settings" component={SettingsScreen} />
          <Stack.Screen name="EditProfile" component={EditProfileScreen} />
          <Stack.Screen name="Searching" component={SearchingScreen} />
          <Stack.Screen name="PaymentMethods" component={PaymentMethodsScreen} />
        </Stack.Navigator>
        <StatusBar style="dark" />
      </NavigationContainer>
      <SweetAlertHost />
    </SafeAreaProvider>
  );
}
