import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import LoginScreen from './src/Loginscreen';
import SignUpScreen from './src/SignUpScreen';
import ForgotPasswordScreen from './src/ForgotPasswordScreen';
import ChangePasswordScreen from './src/ChangePasswordScreen';
import PasswordSuccessScreen from './src/PasswordSuccessScreen';

import HomeScreen from './src/HomePage';
import TransferScreen from './src/TransferScreen';

import SearchScreen from './src/SearchScreen';
import BranchSearchScreen from './src/BranchSearchScreen';
import InterestRateScreen from './src/InterestRateScreen';
import ExchangeRateScreen from './src/ExchangeRateScreen';
import ExchangeScreen from './src/ExchangeScreen';

import MessageScreen, { MessageChatScreen } from './src/MessageScreen';

import SettingScreen from './src/SettingScreen';
import LanguageScreen from './src/LanguageScreen';

type MessageChatParams =
  React.ComponentProps<typeof MessageChatScreen>['route']['params'];

type RootStackParamList = {
  Login: undefined;
  SignUp: undefined;
  ForgotPassword: undefined;
  ChangePassword: undefined;
  PasswordSuccess: undefined;
  Home: undefined;
  Transfer: undefined;
  Search: undefined;
  BranchSearch: undefined;
  InterestRate: undefined;
  ExchangeRate: undefined;
  Exchange: undefined;
  Message: undefined;
  MessageChat: MessageChatParams;
  Setting: undefined;
  Language: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Login"
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="SignUp" component={SignUpScreen} />
        <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
        <Stack.Screen name="ChangePassword" component={ChangePasswordScreen} />
        <Stack.Screen name="PasswordSuccess" component={PasswordSuccessScreen} />

        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Transfer" component={TransferScreen} />

        <Stack.Screen name="Search" component={SearchScreen} />
        <Stack.Screen name="BranchSearch" component={BranchSearchScreen} />
        <Stack.Screen name="InterestRate" component={InterestRateScreen} />
        <Stack.Screen name="ExchangeRate" component={ExchangeRateScreen} />
        <Stack.Screen name="Exchange" component={ExchangeScreen} />

        <Stack.Screen name="Message" component={MessageScreen} />
        <Stack.Screen
          name="MessageChat"
          component={MessageChatScreen}
          getId={({ params }) => params.threadId}
        />

        <Stack.Screen name="Setting" component={SettingScreen} />
        <Stack.Screen name="Language" component={LanguageScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}