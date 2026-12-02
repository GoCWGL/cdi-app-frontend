export type DeviceSession = {
  id: string;
  device: string;
  kind: "laptop" | "phone";
  location: string;
  lastActive: string;
  isCurrent: boolean;
};

export type ProfileData = {
  firstName: string;
  lastName: string;
  displayName: string;
  initials: string;
  role: string;
  businessName: string;
  email: string;
  phone: string;
  jobTitle: string;
  timeZone: string;
  timeZones: string[];
  twoFactorEnabled: boolean;
  memberSince: string;
  sessions: DeviceSession[];
};
