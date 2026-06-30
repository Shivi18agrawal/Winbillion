// navigation/types.ts
import type { GreetingDef } from "../utils/greetingSchedule";
export type RootStackParamList = {
  Greeting: { greeting: GreetingDef } | undefined;
  Registration: undefined;
  Otp: { phoneNumber: string };
  PinSetup: undefined;
  Biometric: undefined;
  ProfileSetup: undefined;
  Market: undefined;
  Notifications: undefined;
  OtherCommodities: undefined;
  AnotherView: undefined;

};
export type DrawerParamList = {
  Market: undefined;
  Notifications: undefined;
};