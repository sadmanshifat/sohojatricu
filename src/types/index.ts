export type VehicleType = 'rickshaw' | 'cng' | 'bike';

export type LocationCategory =
  | 'landmark'
  | 'faculty'
  | 'jhupri'
  | 'male_hall'
  | 'female_hall'
  | 'official_route';

export interface CampusLocation {
  id: string;
  name: string;
  category: LocationCategory;
  lat: number | null;
  lng: number | null;
  verified: boolean;
  aliases?: string[];
  note?: string;
}

export interface CustomLocationInput {
  isCustom: boolean;
  customName: string;
  referenceLocationId: string;
}

export interface OfficialFareEntry {
  id: string;
  fromId: string;
  fromName: string;
  toId: string;
  toName: string;
  baseFare: number;
  note?: string;
}

export interface EstimatedRateConfig {
  rickshaw: { minFare: number; perKm: number };
  cng: { minFare: number; perKm: number };
  bike: { minFare: number; perKm: number };
  lowThreshold: number; // 25 BDT
  lowExtraPerPassenger: number; // 5 BDT
  highExtraPerPassenger: number; // 10 BDT
  roadMultiplier: number; // 1.3
}

export interface FareCalculationResult {
  vehicle: VehicleType;
  passengerCount: number;
  baseFare: number | null;
  additionalPassengers: number;
  extraRatePerPassenger: number;
  extraFare: number;
  totalFare: number | null;
  perPersonFare: number | null;
  isOfficial: boolean;
  isEstimated: boolean;
  usesReferencePoint: boolean;
  sourceLabel: string;
  straightLineKm: number | null;
  roadDistanceKm: number | null;
  warningMessage?: string;
}

export type VerificationStatus = 'unverified' | 'pending' | 'verified';
export type UserRole = 'student' | 'admin';

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  studentId: string;
  department: string;
  session: string;
  phone?: string;
  avatarInitials: string;
  role: UserRole;
  verificationStatus: VerificationStatus;
  rating: number;
  completedRides: number;
  totalSavingsBdt: number;
  joinedAt: string;
}

export type RidePostType = 'share' | 'bike_pillion';

export type RideStatus = 'open' | 'confirmed' | 'completed';

export interface RideItem {
  id: string;
  ownerId: string;
  ownerName: string;
  ownerDept: string;
  ownerSession: string;
  ownerVerified: boolean;
  ownerRating: number;
  postType: RidePostType;
  fromId: string;
  fromName: string;
  fromIsCustom?: boolean;
  fromRefId?: string;
  toId: string;
  toName: string;
  toIsCustom?: boolean;
  toRefId?: string;
  vehicle: VehicleType;
  departureTime: string;
  departureLabel: string;
  totalSeats: number;
  availableSeats: number;
  note?: string;
  baseFare: number | null;
  totalFare: number | null;
  perPersonFare: number | null;
  isOfficialFare: boolean;
  status: RideStatus;
  createdAt: string;
  participantIds: string[];
  pendingRequestIds: string[];
}

export interface ChatMessage {
  id: string;
  threadId: string;
  senderId: string;
  senderName: string;
  isAnonymous: boolean;
  text: string;
  timestamp: string;
}

export interface ChatThread {
  id: string;
  rideId: string;
  routeLabel: string;
  vehicle: VehicleType;
  departureLabel: string;
  partnerName: string;
  partnerDept: string;
  confirmed: boolean;
  anonymousAllowed: boolean;
  lastMessageAt: string;
  unreadCount: number;
  participantIds: string[];
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
}

export interface VerificationSubmission {
  id: string;
  userId: string;
  fullName: string;
  studentId: string;
  department: string;
  session: string;
  phone?: string;
  status: VerificationStatus;
  submittedAt: string;
}

export interface RideHistoryItem {
  id: string;
  fromName: string;
  toName: string;
  vehicle: VehicleType;
  dateLabel: string;
  paidFare: number;
  soloFare: number;
  savedFare: number;
  partnerCount: number;
  status: 'completed' | 'cancelled';
}

export type ActiveTab = 'home' | 'map' | 'board' | 'chat' | 'profile' | 'admin';
